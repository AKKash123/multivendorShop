// Server only. Do not add "use server": these must not be callable from the browser.
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";

export async function razorpayApi<T>(path: string, body?: object): Promise<T> {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay request failed with status ${res.status}`);
  return res.json();
}

export function validSignature(data: string, signature: string, secret: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(data).digest("hex"));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

// Safe to call twice: the browser and the webhook may both report one payment.
export async function markPaid(providerOrderId: string, providerPaymentId: string, amount: number) {
  await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { providerOrderId } });
    if (!payment || payment.amountPaise !== amount) return;

    const { count } = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: ["PENDING", "AUTHORIZED", "FAILED"] } },
      data: { status: "PAID", providerPaymentId },
    });
    if (!count) return;

    await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: "PAID" } });
    await tx.order.updateMany({ where: { id: payment.orderId, status: "PENDING" }, data: { status: "CONFIRMED" } });
  });
}