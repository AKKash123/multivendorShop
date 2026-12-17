"use server";

import type { Prisma, ProductStatus, VendorStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireDemoRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  await requireDemoRole(["ADMIN"]);
  // The demo cookie can be forged, so block writes in production.
  if (process.env.NODE_ENV === "production") throw new Error("Real admin authentication is required");
}

function audit(tx: Prisma.TransactionClient, entity: string, entityId: string, action: string) {
  return tx.auditLog.create({ data: { entity, entityId, action, metadata: { demoAdmin: true } } });
}

export async function setVendorStatus(id: string, status: VendorStatus) {
  await requireAdmin();
  const from: Record<VendorStatus, VendorStatus[]> = {
    PENDING: [],
    APPROVED: ["PENDING", "REJECTED", "SUSPENDED"],
    REJECTED: ["PENDING"],
    SUSPENDED: ["APPROVED"],
  };

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.vendor.updateMany({
      where: { id, status: { in: from[status] ?? [] } },
      data: { status },
    });
    if (count) await audit(tx, "Vendor", id, `VENDOR_${status}`);
  });
  revalidatePath("/admin", "layout");
}

export async function moderateProduct(id: string, status: ProductStatus) {
  await requireAdmin();
  if (status !== "APPROVED" && status !== "REJECTED") throw new Error("Invalid status");

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.product.updateMany({
      where:
        status === "APPROVED"
          ? { id, status: "PENDING", vendor: { status: "APPROVED" } }
          : { id, status: { in: ["PENDING", "APPROVED"] } },
      data: { status },
    });
    if (count) await audit(tx, "Product", id, `PRODUCT_${status}`);
  });
  revalidatePath("/admin", "layout");
}