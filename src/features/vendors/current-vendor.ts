import { requireDemoRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentVendor() {
  await requireDemoRole(["VENDOR", "ADMIN"]);
  if (process.env.NODE_ENV === "production") {
    throw new Error("Demo vendor lookup cannot be used in production");
  }

  const vendor = await prisma.vendor.findFirst({
    where: { user: { email: "vendor@demo.local" } },
  });
  if (!vendor) throw new Error("Demo vendor missing. Run prisma/seed-demo.ts");
  return vendor;
}