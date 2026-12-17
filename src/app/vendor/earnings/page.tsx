import { prisma } from "@/lib/prisma";
import { getCurrentVendor } from "@/features/vendors/current-vendor";
import { rupees } from "@/features/vendors/order-flow";
import s from "@/components/admin/admin.module.css";

export default async function VendorEarnings() {
  const vendor = await getCurrentVendor();
  const where = { vendorId: vendor.id, order: { status: "DELIVERED" as const } };
  const [totals, sales, payouts] = await Promise.all([
    prisma.orderItem.aggregate({ where, _sum: { commissionPaise: true, vendorPayablePaise: true } }),
    prisma.orderItem.findMany({ where, include: { order: true }, orderBy: { order: { createdAt: "desc" } }, take: 50 }),
    prisma.vendorLedgerEntry.findMany({ where: { vendorId: vendor.id, type: "PAYOUT" }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return (
    <main className={`container ${s.page}`}>
      <h1 className="section-title">Earnings</h1>
      <div className={s.grid}>
        <div className={s.panel}>Your share of delivered sales<span className={s.value}>{rupees(totals._sum.vendorPayablePaise ?? 0)}</span></div>
        <div className={s.panel}>Marketplace commission<span className={s.value}>{rupees(totals._sum.commissionPaise ?? 0)}</span></div>
      </div>
      <section className={`${s.panel} ${s.wide}`}>
        <h2>Delivered sales</h2>
        {sales.length === 0 && <p className="muted">No delivered sales yet.</p>}
        {sales.map((i) => <p key={i.id}>{i.order.orderNumber}: {i.productNameSnapshot}, {rupees(i.vendorPayablePaise)}</p>)}
      </section>
      <section className={`${s.panel} ${s.wide}`}>
        <h2>Payouts</h2>
        {payouts.length === 0 && <p className="muted">No payouts recorded.</p>}
        {payouts.map((p) => <p key={p.id}>{p.createdAt.toLocaleDateString("en-IN")}: {p.description}, {rupees(Math.abs(p.amountPaise))}</p>)}
      </section>
    </main>
  );
}