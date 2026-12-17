import { prisma } from "@/lib/prisma";
import { markPaid, validSignature } from "@/features/payments/razorpay";

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const raw = await request.text(); // the signature covers the unparsed body
  if (!secret || !validSignature(raw, request.headers.get("x-razorpay-signature") ?? "", secret)) {
    return new Response("Invalid signature", { status: 400 });
  }

  const event = JSON.parse(raw);
  const entity = event.payload?.payment?.entity;
  if ((event.event === "payment.captured" || event.event === "order.paid") && entity?.order_id) {
    await markPaid(entity.order_id, entity.id, entity.amount);

    const eventId = request.headers.get("x-razorpay-event-id");
    const payment = await prisma.payment.findUnique({ where: { providerOrderId: entity.order_id } });
    if (payment && eventId) {
      await prisma.paymentEvent.upsert({
        where: { providerEventId: eventId },
        update: {},
        create: { paymentId: payment.id, providerEventId: eventId, eventType: event.event, payload: event, processedAt: new Date() },
      });
    }
  }
  return new Response("OK");
}