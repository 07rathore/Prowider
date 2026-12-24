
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
