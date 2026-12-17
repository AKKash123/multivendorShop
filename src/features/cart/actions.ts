"use server";

import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { razorpayApi } from "@/features/payments/razorpay";

export type CartItem = { productId: string; quantity: number };
type Address = {
  addressName: string;
  addressLine: string;
  city: string;
  postalCode: string;
  location?: [number, number] | null;
};

const sellable = { status: "APPROVED", vendor: { status: "APPROVED" } } as const;

export async function getCartProducts(ids: string[]) {
  return prisma.product.findMany({
    where: { id: { in: ids.slice(0, 50) }, ...sellable },
    select: { id: true, name: true, pricePaise: true, stock: true, imageUrl: true },
  });
}

export async function placeOrder(items: CartItem[], address: Address, expectedTotal: number, method: "COD" | "RAZORPAY" = "COD") {
  if (method !== "COD" && method !== "RAZORPAY") return { error: "Choose a payment method." };
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (method === "RAZORPAY" && (!keyId || !process.env.RAZORPAY_KEY_SECRET)) return { error: "Online payment is not set up." };
  // Demo only: every order belongs to one test customer until real login exists.
  if (process.env.NODE_ENV === "production") return { error: "Checkout is not available yet." };

  // The map point is optional. Ignore anything that is not a real coordinate pair.
  const [lat, lng] = Array.isArray(address.location) ? address.location : [];
  const point =
    typeof lat === "number" && typeof lng === "number" && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
      ? { latitude: lat, longitude: lng }
      : {};

  const clean = {
    ...point,
    addressName: String(address.addressName).trim(),
    addressLine: String(address.addressLine).trim(),
    city: String(address.city).trim(),
    postalCode: String(address.postalCode).trim(),
  };
  if (!clean.addressName || !clean.addressLine || !clean.city || !/^\d{6}$/.test(clean.postalCode)) {
    return { error: "Fill in the address with a 6-digit PIN code." };
  }
  const unique = new Set(items.map((i) => i.productId));
  if (!items.length || items.length > 50 || unique.size !== items.length ||
      items.some((i) => !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 100)) {
    return { error: "Your cart is invalid. Check the quantities." };
  }

  try {
    const orderNumber = `SZ-${randomUUID().slice(0, 8).toUpperCase()}`;
    const order = await prisma.$transaction(async (tx) => {
      const customer = await tx.user.upsert({
        where: { email: "customer@demo.local" },
        update: {},
        create: { email: "customer@demo.local", name: "Demo Customer" },
      });

      const lines = [];
      for (const { productId, quantity } of items) {
        // Reduces stock only if enough is left, so two buyers cannot take the same unit.
        const { count } = await tx.product.updateMany({
          where: { id: productId, stock: { gte: quantity }, ...sellable },
          data: { stock: { decrement: quantity } },
        });
        if (!count) throw new Error("UNAVAILABLE");

        const p = await tx.product.findUniqueOrThrow({ where: { id: productId }, include: { vendor: true } });
        const amount = p.pricePaise * quantity;
        const commissionPaise = Math.round((amount * p.vendor.commissionBps) / 10000);
        lines.push({
          productId,
          vendorId: p.vendorId,
          productNameSnapshot: p.name,
          unitPricePaise: p.pricePaise,
          quantity,
          commissionBpsSnapshot: p.vendor.commissionBps,
          commissionPaise,
          vendorPayablePaise: amount - commissionPaise,
        });
      }

      const total = lines.reduce((sum, l) => sum + l.unitPricePaise * l.quantity, 0);
      if (total !== expectedTotal) throw new Error("PRICE_CHANGED");

      return tx.order.create({
        data: {
          ...clean,
          orderNumber,
          customerId: customer.id,
          paymentMethod: method,
          subtotalPaise: total,
          totalPaise: total,
          items: { create: lines },
          payment: { create: { amountPaise: total, method } },
        },
      });
    });
    if (method === "COD") return { orderNumber };

    try {
      const remote = await razorpayApi<{ id: string }>("orders", { amount: order.totalPaise, currency: "INR", receipt: orderNumber });
      await prisma.payment.update({ where: { orderId: order.id }, data: { providerOrderId: remote.id } });
      return { orderNumber, razorpay: { keyId: keyId!, orderId: remote.id, amount: order.totalPaise } };
    } catch (error) {
      // Payment could not start, so cancel the order and put the stock back.
      await prisma.$transaction([
        prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED", paymentStatus: "FAILED" } }),
        ...items.map((i) => prisma.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } })),
      ]);
      throw error;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "UNAVAILABLE") return { error: "An item is no longer available in that quantity." };
    if (message === "PRICE_CHANGED") return { error: "A price changed. Reload the page to see the new total." };
    console.error("Checkout failed:", error);
    return { error: "The order could not be placed. Try again." };
  }
}