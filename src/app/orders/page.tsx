import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/money";
import s from "./order.module.css";

export const dynamic = "force-dynamic";

const steps = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"] as const;
const stepNames = ["Placed", "Confirmed", "Processing", "Shipped", "Out for delivery", "Delivered"];
const readable = (value: string) => value.replaceAll("_", " ").toLowerCase();

export default async function OrdersPage() {
  // Demo only: shows the test customer's orders until real login exists.
  if (process.env.NODE_ENV === "production") {
    return (
      <main className={`container ${s.page}`}>
        <h1>My orders</h1>
        <p>Sign in to view order history, payment status and delivery updates.</p>
        <Link href="/login" className="btn">Sign in</Link>
      </main>
    );
  }

  const orders = await prisma.order.findMany({
    where: { customer: { email: "customer@demo.local" } },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <main className={`container ${s.page}`}>
      <Link href="/" className="muted">← Marketplace</Link>
      <h1>My orders</h1>

      {orders.length === 0 && (
        <div className={s.card}>
          <p>You have no orders yet.</p>
          <Link href="/" className="btn">Start shopping</Link>
        </div>
      )}

      {orders.map((order) => {
        const current = steps.findIndex((step) => step === order.status);
        return (
          <article key={order.id} className={s.card}>
            <div className={s.head}>
              <div>
                <strong>{order.orderNumber}</strong>
                <div className={s.muted}>
                  {order.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })}
                </div>
              </div>
              <div>
                <strong>{formatINR(order.totalPaise)}</strong>
                <div className={s.muted}>
                  {order.paymentMethod === "COD" ? "Cash on delivery" : "Razorpay"}, payment {readable(order.paymentStatus)}
                </div>
              </div>
            </div>

            {order.status === "CANCELLED" ? (
              <p><strong>This order was cancelled.</strong></p>
            ) : (
              <ol className={s.steps} aria-label="Delivery progress">
                {stepNames.map((name, i) => (
                  <li key={name} className={i <= current ? s.done : undefined} aria-current={i === current ? "step" : undefined}>{name}</li>
                ))}
              </ol>
            )}

            {order.items.map((item) => (
              <div key={item.id} className={s.line}>
                <span>{item.quantity} × {item.productNameSnapshot}</span>
                <span>{formatINR(item.unitPricePaise * item.quantity)}</span>
              </div>
            ))}
            <p className={s.muted}>
              Deliver to {order.addressName}, {order.addressLine}, {order.city} {order.postalCode}
            </p>
          </article>
        );
      })}
    </main>
  );
}