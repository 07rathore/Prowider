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


export function selectRotatingProviders(
  rotationPool: string[],
  rotationIndex: number,
  requiredCount: number
): {
  selectedProviders: string[];
  nextRotationIndex: number;
} {
  const poolSize = rotationPool.length;

  if (poolSize === 0) {
    throw new Error("Rotation pool is empty");
  }

  if (requiredCount > poolSize || requiredCount < 0) {
    throw new Error("Invalid required provider count");
  }

  const selectedProviders: string[] = [];

  for (let i = 0; i < requiredCount; i++) {
    const index = (rotationIndex + i) % poolSize;

    selectedProviders.push(rotationPool[index]);
  }

  const nextRotationIndex =
    (rotationIndex + requiredCount) % poolSize;

  return {
    selectedProviders,
    nextRotationIndex,
  };
}


export async function getRotationIndex(serviceId: number) {
  const state = await prisma.allocationState.findUnique({
    where: {
      serviceId: serviceId,
    },
  });

  if (!state) {
    throw new Error(
      `Allocation state not found for service ${serviceId}`
    );
  }

  return state.rotationIndex;
}


export async function updateRotationIndex(
  serviceId: number,
  nextRotationIndex: number
) {
  return prisma.allocationState.update({
    where: {
      serviceId: serviceId,
    },
    data: {
      rotationIndex: nextRotationIndex,
    },
  });
}
