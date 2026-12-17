import Link from "next/link";
import type { ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentVendor } from "@/features/vendors/current-vendor";
import { archiveProduct, restoreProduct, submitForReview, updateStock } from "@/features/products/actions";
import s from "./products.module.css";

const labels: Record<ProductStatus, string> = { DRAFT: "Draft", PENDING: "In review", APPROVED: "Live", REJECTED: "Rejected", ARCHIVED: "Archived" };
const filters = ["ALL", "APPROVED", "PENDING", "DRAFT", "REJECTED", "ARCHIVED"] as const;

export default async function VendorProducts({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const vendor = await getCurrentVendor();
  const query = (await searchParams).status;
  const filter = filters.find((f) => f === query) ?? "ALL";

  const [all, products] = await Promise.all([
    prisma.product.groupBy({ by: ["status"], where: { vendorId: vendor.id }, _count: { _all: true } }),
    prisma.product.findMany({
      where: { vendorId: vendor.id, ...(filter === "ALL" ? { status: { not: "ARCHIVED" } } : { status: filter }) },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const count = (status: string) => all.find((a) => a.status === status)?._count._all ?? 0;

  return (
    <main className={`container ${s.page}`}>
      <div className={s.head}>
        <h1>Products</h1>
        <Link href="/vendor/products/new" className={s.primary}>Add product</Link>
      </div>
      {vendor.status !== "APPROVED" && (
        <p className={s.notice}>You can save drafts. Submitting for review opens once your store is approved.</p>
      )}

      <nav className={s.tabs} aria-label="Filter products">
        {filters.map((f) => (
          <Link key={f} href={f === "ALL" ? "?" : `?status=${f}`} aria-current={f === filter ? "page" : undefined}>
            {f === "ALL" ? "All" : labels[f]}{f !== "ALL" && ` (${count(f)})`}
          </Link>
        ))}
      </nav>

      {products.length === 0 && <p>No products here yet.</p>}

      <div className={s.list}>
        {products.map((p) => (
          <div key={p.id} className={s.item}>
            {p.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.imageUrl} alt={p.name} className={s.thumb} width={72} height={72} />
            ) : (
              <span className={s.thumb}>No image</span>
            )}
            <div className={s.info}>
              <strong>{p.name}</strong>
              <div className={s.meta}>
                ₹{(p.pricePaise / 100).toFixed(2)} · {p.category?.name ?? "No category"}
                {p.sku ? ` · SKU ${p.sku}` : ""}
              </div>
              <div className={s.meta}>
                <span className={s.badge} data-status={p.status}>{labels[p.status]}</span>{" "}
                <span className={p.stock <= 5 && p.status === "APPROVED" ? s.low : undefined}>{p.stock} in stock</span>
              </div>
            </div>

            <div className={s.actions}>
              {p.status === "ARCHIVED" ? (
                <form action={restoreProduct.bind(null, p.id)}><button className={s.button}>Restore</button></form>
              ) : (
                <>
                  <form action={updateStock.bind(null, p.id)} className={s.stock}>
                    <input name="stock" type="number" min="0" step="1" required defaultValue={p.stock} aria-label={`Stock for ${p.name}`} />
                    <button className={s.button}>Save</button>
                  </form>
                  <Link href={`/vendor/products/${p.id}/edit`}>Edit</Link>
                  {(p.status === "DRAFT" || p.status === "REJECTED") && vendor.status === "APPROVED" && (
                    <form action={submitForReview.bind(null, p.id)}><button className={s.button}>Submit for review</button></form>
                  )}
                  <form action={archiveProduct.bind(null, p.id)}><button className={s.button}>Archive</button></form>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}