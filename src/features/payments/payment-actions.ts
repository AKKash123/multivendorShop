"use server";

import { prisma } from "@/lib/prisma";
import { markPaid, razorpayApi, validSignature } from "./razorpay";

export async function confirmPayment(orderId: string, paymentId: string, signature: string) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const known = await prisma.payment.findUnique({ where: { providerOrderId: String(orderId) } });
  if (!secret || !known || !/^pay_\w+$/.test(paymentId) ||
      !validSignature(`${known.providerOrderId}|${paymentId}`, String(signature), secret)) {
    return { ok: false };
  }

  const payment = await razorpayApi<{ status: string; amount: number; order_id: string }>(`payments/${paymentId}`);
  if (payment.status !== "captured" || payment.order_id !== orderId) return { ok: false };
  await markPaid(orderId, paymentId, payment.amount);
  return { ok: true };
}