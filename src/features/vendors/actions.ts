"use server";

import type { OrderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentVendor } from "@/features/vendors/current-vendor";
import { nextStatus } from "./order-flow";

export async function advanceOrder(orderId: string, current: OrderStatus) {
  const vendor = await getCurrentVendor();
  const next = nextStatus[current];
  if (vendor.status !== "APPROVED" || !next) throw new Error("Order cannot be updated");

  // Only when every item in the order belongs to this vendor.
  await prisma.order.updateMany({
    where: { id: orderId, status: current, items: { some: { vendorId: vendor.id }, every: { vendorId: vendor.id } } },
    data: { status: next },
  });
  revalidatePath("/vendor", "layout");
}

export async function saveSettings(form: FormData) {
  const vendor = await getCurrentVendor();
  const storeName = String(form.get("storeName") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const gstNumber = String(form.get("gstNumber") ?? "").trim().toUpperCase();
  if (!storeName) throw new Error("Store name is required");
  if (gstNumber && !/^[0-9A-Z]{15}$/.test(gstNumber)) throw new Error("GSTIN must be 15 letters and digits");

  await prisma.vendor.update({
    where: { id: vendor.id },
    data: { storeName, description: description || null, gstNumber: gstNumber || null },
  });
  revalidatePath("/vendor", "layout");
}