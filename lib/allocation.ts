import { prisma } from "./db";

export type AllocationRule = {
  mandatoryProviders: string[];
  rotationProviders: string[];
  rotationCount: number;
};

export function getAllocationRules(
  serviceId: number
): AllocationRule {
  switch (serviceId) {
    case 1:
      return {
        mandatoryProviders: ["P1"],
        rotationProviders: ["P2", "P3", "P4"],
        rotationCount: 2,
      };

    case 2:
      return {
        mandatoryProviders: ["P5"],
        rotationProviders: ["P6", "P7", "P8"],
        rotationCount: 2,
      };

    case 3:
      return {
        mandatoryProviders: ["P1", "P4"],
        rotationProviders: [
          "P2", "P3", "P5", "P6", "P7", "P8",
        ],
        rotationCount: 1,
      };

    default:
      throw new Error("Invalid service ID");
  }
}




export async function getEligibleProviders(
  serviceId: number
) {
  const providers = await prisma.provider.findMany({
    where: {
      isActive: true,
      services: {
        some: {
          serviceId,
        },
      },
    },
    orderBy: {
      code: "asc",
    },
  });

  return providers.filter(
  (provider: { quotaUsed: number; monthlyQuota: number }) =>
    provider.quotaUsed < provider.monthlyQuota
);
}