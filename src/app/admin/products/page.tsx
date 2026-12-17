import Link from "next/link";
import type { ProductStatus } from "@prisma/client";
import { requireDemoRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { moderateProduct } from "@/features/admin/actions";
import s from "@/components/admin/admin.module.css";

const statuses: ProductStatus[] = ["PENDING", "APPROVED", "REJECTED"];

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireDemoRole(["ADMIN"]);
  const query = (await searchParams).status;
  const status = statuses.find((x) => x === query) ?? "PENDING";
  const products = await prisma.product.findMany({
    where: { status }, include: { vendor: true }, orderBy: { updatedAt: "asc" }, take: 50,
  });

  return (
    <main className={`container ${s.page}`}>
      <Link href="/admin/dashboard" className="muted">← Dashboard</Link>
      <h1 className="section-title">Product moderation</h1>
      <nav className={s.tabs}>
        {statuses.map((x) => <Link key={x} href={`?status=${x}`} aria-current={x === status ? "page" : undefined}>{x}</Link>)}
      </nav>
      {products.length === 0 && <p className="muted">No products with this status.</p>}
      {products.map((p) => (
        <div key={p.id} className={`${s.panel} ${s.item}`}>
          <div className={s.grow}>
            <strong>{p.name}</strong>
            <div className="muted">{p.vendor.storeName}, ₹{(p.pricePaise / 100).toFixed(2)}, stock {p.stock}</div>
            <div>{p.description}</div>
            {p.imageUrl && <a href={p.imageUrl} target="_blank" rel="noreferrer">View image</a>}
          </div>
          {status === "PENDING" && (p.vendor.status === "APPROVED" ? (
            <form action={moderateProduct.bind(null, p.id, "APPROVED")}><button className={s.button}>Approve</button></form>
          ) : <span className="muted">Vendor not approved</span>)}
          {status !== "REJECTED" && (
            <form action={moderateProduct.bind(null, p.id, "REJECTED")}>
              <button className={s.button}>{status === "APPROVED" ? "Take down" : "Reject"}</button>
            </form>
          )}
        </div>
      ))}
    </main>
  );
}