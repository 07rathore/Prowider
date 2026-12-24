
import { prisma } from "./db";
import { allocateLead } from "./allocate-lead";

async function main() {
  // Prevent accidentally allocating the same lead twice.
  const existingLead = await prisma.lead.findUnique({
    where: { id: 2 },
    include: { assignments: true },
  });

  if (!existingLead) {
    throw new Error("Test lead not found");
  }

  if (
    existingLead.allocationStatus !== "PENDING" ||
    existingLead.assignments.length > 0
  ) {
    console.log("Lead already processed. Skipping allocation.");
    return;
  }

  // Execute actual database allocation.
  const result = await allocateLead(2);

  console.log("\nAllocation result:");
  console.log(result);

  // Verify assignments.
  const assignments = await prisma.assignment.findMany({
    where: { leadId: 2 },
    include: { provider: true },
  });

  console.log("\nAssigned providers:");
  console.log(
    assignments.map((a) => ({
      provider: a.provider.code,
      quotaUsed: a.provider.quotaUsed,
    }))
  );

  // Verify rotation.
  const state = await prisma.allocationState.findUnique({
    where: { serviceId: 1 },
  });

  console.log("\nUpdated rotation state:");
  console.log(state);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
