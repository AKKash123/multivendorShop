import Link from "next/link";
import { requireDemoRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ColumnChart, RowChart } from "@/components/admin/Charts";
import s from "@/components/admin/admin.module.css";

const day = (date: Date) =>
  date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "Asia/Kolkata" });

export default async function AdminDashboard() {
  await requireDemoRole(["ADMIN"]);
  const now = Date.now();
  const days = Array.from({ length: 14 }, (_, i) => day(new Date(now - (13 - i) * 86_400_000)));

  const [vendors, products, orders, sales] = await Promise.all([
    prisma.vendor.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.product.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.findMany({
      where: { createdAt: { gte: new Date(now - 14 * 86_400_000) } },
      select: { createdAt: true },
    }),
    prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { totalPaise: true } }),
  ]);

  const toPoints = (rows: { status: string; _count: { _all: number } }[], statuses: string[]) =>
    statuses.map((label) => ({ label, value: rows.find((r) => r.status === label)?._count._all ?? 0 }));
  const vendorData = toPoints(vendors, ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"]);
  const productData = toPoints(products, ["DRAFT", "PENDING", "APPROVED", "REJECTED", "ARCHIVED"]);
  const orderData = days.map((label) => ({
    label,
    value: orders.filter((o) => day(o.createdAt) === label).length,
  }));
  const paid = ((sales._sum.totalPaise ?? 0) / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });

  return (
    <main className={`container ${s.page}`}>
      <Link href="/" className="muted">← Marketplace</Link>
      <h1 className="section-title">Marketplace administration</h1>

      <div className={s.grid}>
        <Link href="/admin/vendors" className={s.panel}>
          Vendors awaiting approval<span className={s.value}>{vendorData[0].value}</span>Review vendors
        </Link>
        <Link href="/admin/products" className={s.panel}>
          Products awaiting review<span className={s.value}>{productData[1].value}</span>Review products
        </Link>
        <div className={s.panel}>Paid order value<span className={s.value}>{paid}</span>All time</div>
      </div>

      <section className={`${s.panel} ${s.wide}`}>
        <h2>Orders in the last 14 days</h2>
        <ColumnChart data={orderData} />
      </section>
      <div className={s.grid}>
        <section className={s.panel}><h2>Vendors by status</h2><RowChart data={vendorData} /></section>
        <section className={s.panel}><h2>Products by status</h2><RowChart data={productData} /></section>
      </div>
    </main>
  );
}