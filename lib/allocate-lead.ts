
import { prisma } from "./db";
import { getAllocationRules } from "./allocation";

export async function inspectAllocationLocks(serviceId: number) {
    return prisma.$transaction(async (tx) => {
        const rules = getAllocationRules(serviceId);

        // Step 1: Lock the rotation state for this service.
        const allocationState = await tx.$queryRaw<
            { serviceId: number; rotationIndex: number }[]
        >`
      SELECT "serviceId", "rotationIndex"
      FROM "AllocationState"
      WHERE "serviceId" = ${serviceId}
      FOR UPDATE
    `;

        if (allocationState.length === 0) {
            throw new Error(
                `Allocation state not found for service ${serviceId}`
            );
        }

        // Step 2: Lock all providers who can serve this service.
        const lockedProviders = await tx.$queryRaw<
            { id: number; code: string }[]
        >`
      SELECT p."id", p."code"
      FROM "Provider" p
      INNER JOIN "ProviderService" ps
        ON ps."providerId" = p."id"
      WHERE ps."serviceId" = ${serviceId}
      ORDER BY p."id"
      FOR UPDATE OF p
    `;

        // Step 3: Read their latest database values.
        const providers = await tx.provider.findMany({
            where: {
                code: {
                    in: [
                        ...rules.mandatoryProviders,
                        ...rules.rotationProviders,
                    ],
                },
            },
            orderBy: {
                id: "asc",
            },
        });

        return {
            serviceId,
            rotationIndex: allocationState[0].rotationIndex,
            lockedProviderCodes: lockedProviders.map(
                (provider) => provider.code
            ),
            providers: providers.map((provider) => ({
                code: provider.code,
                isActive: provider.isActive,
                quotaUsed: provider.quotaUsed,
                monthlyQuota: provider.monthlyQuota,
            })),
        };
    });
}


export async function allocateLead(leadId: number) {
    return prisma.$transaction(async (tx) => {
        // 1. Find the lead.
        const lead = await tx.lead.findUnique({
            where: { id: leadId },
        });

        if (!lead) {
            throw new Error(`Lead ${leadId} not found`);
        }

        // Prevent allocating an already processed lead again.
        const existingAssignments = await tx.assignment.findMany({
            where: { leadId },
            include: {
                provider: {
                    select: { code: true },
                },
            },
        });

        if (lead.allocationStatus === "ASSIGNED") {
            if (existingAssignments.length !== 3) {
                throw new Error("Inconsistent allocation: expected exactly 3 assignments");
            }

            return {
                success: true,
                reason: null,
                selectedProviders: existingAssignments.map(
                    (assignment) => assignment.provider.code
                ),
                alreadyAllocated: true,
            };
        }

        if (existingAssignments.length > 0) {
            throw new Error("Inconsistent allocation: pending lead already has assignments");
        }

        const serviceId = lead.serviceId;
        const rules = getAllocationRules(serviceId);

        // 2. Lock the service's rotation state.
        const states = await tx.$queryRaw<
            { serviceId: number; rotationIndex: number }[]
        >`
      SELECT "serviceId", "rotationIndex"
      FROM "AllocationState"
      WHERE "serviceId" = ${serviceId}
      FOR UPDATE
    `;

        if (states.length === 0) {
            throw new Error(`Allocation state missing for service ${serviceId}`);
        }

        const rotationIndex = states[0].rotationIndex;

        // 3. Lock all providers for this service in consistent order.
        await tx.$queryRaw<{ id: number }[]>`
      SELECT p."id"
      FROM "Provider" p
      INNER JOIN "ProviderService" ps
        ON ps."providerId" = p."id"
      WHERE ps."serviceId" = ${serviceId}
      ORDER BY p."id"
      FOR UPDATE OF p
    `;

        // 4. Read the latest provider information.
        const providers = await tx.provider.findMany({
            where: {
                code: {
                    in: [
                        ...rules.mandatoryProviders,
                        ...rules.rotationProviders,
                    ],
                },
            },
        });

        const providerMap = new Map(
            providers.map((provider) => [provider.code, provider])
        );

        const eligibleCodes = providers
            .filter(
                (provider) =>
                    provider.isActive &&
                    provider.quotaUsed < provider.monthlyQuota
            )
            .map((provider) => provider.code);

        // 5. Check mandatory providers.
        const missingMandatory = rules.mandatoryProviders.filter(
            (code) => !eligibleCodes.includes(code)
        );

        if (missingMandatory.length > 0) {
            const reason = `Mandatory provider unavailable: ${missingMandatory.join(", ")}`;

            await tx.lead.update({
                where: { id: leadId },
                data: {
                    allocationStatus: "PENDING",
                    allocationReason: reason,
                },
            });

            return {
                success: false,
                reason,
                selectedProviders: [],
            };
        }

        // 6. Select rotating providers from the full rotation pool.
        const pool = rules.rotationProviders;
        const selectedRotation: string[] = [];

        let nextRotationIndex = rotationIndex % pool.length;

        for (let i = 0; i < pool.length; i++) {
            const index = (rotationIndex + i) % pool.length;
            const code = pool[index];

            if (eligibleCodes.includes(code)) {
                selectedRotation.push(code);
                nextRotationIndex = (index + 1) % pool.length;
            }

            if (selectedRotation.length === rules.rotationCount) {
                break;
            }
        }

        // 7. Check whether enough rotating providers are available.
        if (selectedRotation.length < rules.rotationCount) {
            const reason = "Not enough eligible rotation providers";

            await tx.lead.update({
                where: { id: leadId },
                data: {
                    allocationStatus: "PENDING",
                    allocationReason: reason,
                },
            });

            return {
                success: false,
                reason,
                selectedProviders: [],
            };
        }

        const selectedProviders = [
            ...rules.mandatoryProviders,
            ...selectedRotation,
        ];

        // 8. Increase quota for each selected provider.
        for (const code of selectedProviders) {
            const provider = providerMap.get(code);

            if (!provider) {
                throw new Error(`Provider ${code} not found`);
            }

            const updated = await tx.provider.updateMany({
                where: {
                    id: provider.id,
                    isActive: true,
                    quotaUsed: provider.quotaUsed,
                    monthlyQuota: { gte: provider.quotaUsed + 1 },
                },
                data: {
                    quotaUsed: { increment: 1 },
                },
            });

            if (updated.count !== 1) {
                throw new Error(`Quota update failed for ${code}`);
            }
        }

        // 9. Create assignments.
        await tx.assignment.createMany({
            data: selectedProviders.map((code) => ({
                leadId,
                providerId: providerMap.get(code)!.id,
            })),
        });

        // 10. Save the next rotation position.
        await tx.allocationState.update({
            where: { serviceId },
            data: { rotationIndex: nextRotationIndex },
        });

        // 11. Mark the lead as successfully allocated.
        await tx.lead.update({
            where: { id: leadId },
            data: {
                allocationStatus: "ASSIGNED",
                allocationReason: null,
            },
        });

        return {
            success: true,
            reason: null,
            selectedProviders,
            nextRotationIndex,
        };
    });
}
