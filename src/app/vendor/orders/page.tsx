import { prisma } from "@/lib/prisma";
import { getCurrentVendor } from "@/features/vendors/current-vendor";
import { advanceOrder } from "@/features/vendors/actions";
import { nextStatus, readable, rupees } from "@/features/vendors/order-flow";
import s from "@/components/admin/admin.module.css";

export default async function VendorOrders() {
  const vendor = await getCurrentVendor();
  const orders = await prisma.order.findMany({
    where: { items: { some: { vendorId: vendor.id } } },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <main className={`container ${s.page}`}>
      <h1 className="section-title">Orders</h1>
      {orders.length === 0 && <p className="muted">No orders yet.</p>}
      {orders.map((o) => {
        const mine = o.items.filter((i) => i.vendorId === vendor.id);
        const next = nextStatus[o.status];
        return (
          <div key={o.id} className={`${s.panel} ${s.item}`}>
            <div className={s.grow}>
              <strong>{o.orderNumber}</strong> ({readable(o.status)})
              {mine.map((i) => <div key={i.id}>{i.quantity} × {i.productNameSnapshot}, {rupees(i.unitPricePaise * i.quantity)}</div>)}
              <div className="muted">{o.addressName}, {o.addressLine}, {o.city} {o.postalCode}</div>
            </div>
            {next && (mine.length === o.items.length && vendor.status === "APPROVED" ? (
              <form action={advanceOrder.bind(null, o.id, o.status)}><button className={s.button}>Mark {readable(next)}</button></form>
            ) : <span className="muted">{mine.length < o.items.length ? "Shared order: admin updates it" : "Store not approved"}</span>)}
          </div>
        );
      })}
    </main>
  );
}