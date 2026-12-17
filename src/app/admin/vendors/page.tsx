import Link from "next/link";
import type { VendorStatus } from "@prisma/client";
import { requireDemoRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { setVendorStatus } from "@/features/admin/actions";
import s from "@/components/admin/admin.module.css";

const statuses: VendorStatus[] = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"];

export default async function AdminVendors({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireDemoRole(["ADMIN"]);
  const query = (await searchParams).status;
  const status = statuses.find((x) => x === query) ?? "PENDING";
  const vendors = await prisma.vendor.findMany({
    where: { status }, include: { user: true }, orderBy: { createdAt: "asc" }, take: 50,
  });

  return (
    <main className={`container ${s.page}`}>
      <Link href="/admin/dashboard" className="muted">← Dashboard</Link>
      <h1 className="section-title">Vendor approvals</h1>
      <nav className={s.tabs}>
        {statuses.map((x) => <Link key={x} href={`?status=${x}`} aria-current={x === status ? "page" : undefined}>{x}</Link>)}
      </nav>
      {vendors.length === 0 && <p className="muted">No vendors with this status.</p>}
      {vendors.map((v) => (
        <div key={v.id} className={`${s.panel} ${s.item}`}>
          <div className={s.grow}>
            <strong>{v.storeName}</strong>
            <div className="muted">{v.user.name}, {v.user.email}. GST: {v.gstNumber ?? "not provided"}</div>
          </div>
          {status !== "APPROVED" && (
            <form action={setVendorStatus.bind(null, v.id, "APPROVED")}><button className={s.button}>Approve</button></form>
          )}
          {status === "PENDING" && (
            <form action={setVendorStatus.bind(null, v.id, "REJECTED")}><button className={s.button}>Reject</button></form>
          )}
          {status === "APPROVED" && (
            <form action={setVendorStatus.bind(null, v.id, "SUSPENDED")}><button className={s.button}>Suspend</button></form>
          )}
        </div>
      ))}
    </main>
  );
}