
import { prisma } from "./db";

async function main() {
  const lead = await prisma.lead.create({
    data: {
      customerName: "Test Customer",
      mobile: "9999990001",
      city: "Motihari",
      description: "Testing provider allocation",
      serviceId: 1,
    },
  });

  console.log("Test lead created:");
  console.log(lead);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
