import { prisma } from "./db";
import { allocateLead } from "./allocate-lead";

async function main() {
  console.log("Calling allocation again for lead 2...");

  const result = await allocateLead(2);

  console.log(result);

  const providers = await prisma.provider.findMany({
    where: {
      code: { in: ["P1", "P2", "P4"] },
    },
    orderBy: { code: "asc" },
  });

  console.log("\nProvider quotas after second call:");

  console.log(
    providers.map((p) => ({
      code: p.code,
      quotaUsed: p.quotaUsed,
    }))
  );
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });