
import {
  getRotationIndex,
  updateRotationIndex,
  selectRotatingProviders,
} from "./allocation";

import { prisma } from "./db";

async function main() {
  const serviceId = 1;

  const pool = ["P2", "P3", "P4"];

  const currentIndex = await getRotationIndex(serviceId);

  console.log("Current database index:", currentIndex);

  const result = selectRotatingProviders(
    pool,
    currentIndex,
    2
  );

  console.log("Selected providers:", result.selectedProviders);

  await updateRotationIndex(
    serviceId,
    result.nextRotationIndex
  );

  console.log("Next index:", result.nextRotationIndex);

  const savedIndex = await getRotationIndex(serviceId);

  console.log("Verified database index:", savedIndex);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
