
import { inspectAllocationLocks } from "./allocate-lead";

async function main() {
  for (const serviceId of [1, 2, 3]) {
    console.log(`\nService ${serviceId}:`);

    const result = await inspectAllocationLocks(serviceId);

    console.log(result);
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    const { prisma } = await import("./db");
    await prisma.$disconnect();
  });
