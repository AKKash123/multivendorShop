import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentVendor } from "@/features/vendors/current-vendor";
import s from "./dashboard.module.css";

const rupees = (paise: number) => (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "Asia/Kolkata" });

export default async function VendorDashboard() {
  const vendor = await getCurrentVendor(); // also checks the role
  const vendorId = vendor.id;
  const now = Date.now();
  const mine = { items: { some: { vendorId } } };

  const [live, inReview, openOrders, delivered, sales, orders, lowStock] = await Promise.all([
    prisma.product.count({ where: { vendorId, status: "APPROVED" } }),
    prisma.product.count({ where: { vendorId, status: "PENDING" } }),
    prisma.order.count({ where: { ...mine, status: { notIn: ["DELIVERED", "CANCELLED"] } } }),
    prisma.orderItem.aggregate({ where: { vendorId, order: { status: "DELIVERED" } }, _sum: { vendorPayablePaise: true } }),
    prisma.orderItem.findMany({
      where: { vendorId, order: { createdAt: { gte: new Date(now - 14 * 86_400_000) }, status: { not: "CANCELLED" } } },
      select: { quantity: true, unitPricePaise: true, order: { select: { createdAt: true } } },
    }),
    prisma.order.findMany({ where: mine, include: { items: { where: { vendorId } } }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.product.findMany({ where: { vendorId, status: "APPROVED", stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 5 }),
  ]);

  const chart = Array.from({ length: 14 }, (_, i) => {
    const label = day(new Date(now - (13 - i) * 86_400_000));
    const value = sales.filter((x) => day(x.order.createdAt) === label).reduce((sum, x) => sum + x.unitPricePaise * x.quantity, 0);
    return { label, value };
  });
  const max = Math.max(1, ...chart.map((c) => c.value));
  const period = chart.reduce((sum, c) => sum + c.value, 0);

  const kpis = [
    ["Sales, last 14 days", rupees(period)],
    ["Earned on delivered orders", rupees(delivered._sum.vendorPayablePaise ?? 0)],
    ["Open orders", openOrders],
    ["Live products", live],
    ["In review", inReview],
  ];

  return (
    <main className={`container ${s.page}`}>
      <header className={s.head}>
        <div>
          <h1>{vendor.storeName}</h1>
          <span className={s.badge} data-status={vendor.status}>{vendor.status.toLowerCase()}</span>
        </div>
        <Link href="/vendor/products/new" className={s.primary}>Add product</Link>
      </header>

      <div className={s.kpis}>
        {kpis.map(([label, value]) => <div key={label} className={s.kpi}>{label}<strong>{value}</strong></div>)}
      </div>

      <div className={s.columns}>
        <div className={s.stack}>
          <section className={s.panel}>
            <h2>Daily sales, last 14 days</h2>
            <div className={s.chart}>
              {chart.map((c) => (
                <div key={c.label} className={s.col} title={`${c.label}: ${rupees(c.value)}`}>
                  <div className={s.bar} style={{ height: `${(c.value / max) * 85}%` }} />
                  <span>{c.label.slice(0, 2)}</span>
                </div>
              ))}
            </div>
          </section>
          <section className={s.panel}>
            <h2>Recent orders</h2>
            {orders.length === 0 ? <p>No orders yet.</p> : (
              <div className={s.scroll}>
                <table className={s.table}>
                  <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Your total</th></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td>{o.orderNumber}</td>
                        <td>{day(o.createdAt)}</td>
                        <td>{o.status.replaceAll("_", " ").toLowerCase()}</td>
                        <td>{rupees(o.items.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p><Link href="/vendor/orders">View all orders</Link></p>
          </section>
        </div>

        <section className={s.panel}>
          <h2>Low stock</h2>
          {lowStock.length === 0 && <p>No live product has 5 or fewer units.</p>}
          {lowStock.map((p) => <div key={p.id} className={s.line}><span>{p.name}</span><strong>{p.stock} left</strong></div>)}
          <p><Link href="/vendor/products">Manage stock</Link></p>
        </section>
      </div>
    </main>
  );
}