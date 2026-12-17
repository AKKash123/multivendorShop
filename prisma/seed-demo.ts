import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "vendor@demo.local" },
    update: { role: "VENDOR" },
    create: { email: "vendor@demo.local", name: "Demo Vendor", role: "VENDOR" },
  });

  await prisma.vendor.upsert({
    where: { userId: user.id },
    update: { status: "APPROVED" },
    create: { userId: user.id, storeName: "Demo Store", slug: "demo-store", status: "APPROVED" },
  });

  await prisma.category.upsert({
    where: { slug: "general" },
    update: {},
    create: { name: "General", slug: "general" },
  });
}

main().finally(() => prisma.$disconnect());