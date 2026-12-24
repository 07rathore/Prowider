import { prisma } from "./db";

async function main() {
  const services = await prisma.service.findMany();

  console.log("Database connected!");
  console.log(services);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });