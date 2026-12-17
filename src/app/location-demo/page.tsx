import type { Metadata } from "next";
import Link from "next/link";
import DeliveryMap from "@/components/maps/DeliveryMap";
import s from "./location.module.css";

export const metadata: Metadata = { title: "Delivery location | Shopezzy" };

export default function LocationPage() {
  return (
    <main className={`container ${s.page}`}>
      <Link href="/cart" className={s.muted}>← Back to cart</Link>
      <h1>Choose your delivery location</h1>
      <p className={s.muted}>Find your area on the map to check where your order should arrive.</p>

      <div className={s.layout}>
        <section className={s.panel} aria-label="Delivery map">
          <DeliveryMap />
        </section>

        <aside className={s.panel}>
          <h2>For a smooth delivery</h2>
          <ul>
            <li>Check that the map shows the right building or entrance.</li>
            <li>Add your house number and a nearby landmark to the address.</li>
            <li>Confirm the PIN code before placing your order.</li>
          </ul>
          <Link href="/cart" className={s.button}>Continue to cart</Link>
        </aside>
      </div>
    </main>
  );
}