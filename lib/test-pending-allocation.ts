
import { prisma } from "./db";
import { allocateLead } from "./allocate-lead";

async function main() {
  const provider = await prisma.provider.findUnique({
    where: { code: "P1" },
  });

  if (!provider || !provider.isActive) {
    throw new Error("P1 is missing or already inactive. Test stopped.");
  }

  let leadId: number | undefined;

  try {
    // Create a fresh Service 1 lead.
    const lead = await prisma.lead.create({
      data: {
        customerName: "Pending Test Customer",
        mobile: "9999990002",
        city: "Motihari",
        description: "Testing unavailable mandatory provider",
        serviceId: 1,
      },
    });

    leadId = lead.id;

    // Temporarily deactivate mandatory provider P1.
    await prisma.provider.update({
      where: { code: "P1" },
      data: { isActive: false },
    });

    const result = await allocateLead(lead.id);

    console.log("\nAllocation result:");
    console.log(result);

    const savedLead = await prisma.lead.findUnique({
      where: { id: lead.id },
      include: { assignments: true },
    });

    console.log("\nSaved lead:");
    console.log(savedLead);
  } finally {
    // Always restore P1 to its original active state.
    await prisma.provider.update({
      where: { code: "P1" },
      data: { isActive: provider.isActive },
    });

    console.log("\nP1 restored to active.");
  }

  if (leadId) {
    const assignments = await prisma.assignment.count({
      where: { leadId },
    });

    console.log("Assignment count:", assignments);
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
