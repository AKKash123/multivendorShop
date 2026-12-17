import Link from "next/link";
import type { ReactNode } from "react";
import s from "@/components/admin/admin.module.css";

const links = [["dashboard", "Overview"], ["products", "Products"], ["orders", "Orders"], ["earnings", "Earnings"], ["settings", "Store settings"]];

export default function VendorLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <nav className={`container ${s.tabs}`} aria-label="Vendor">
        {links.map(([path, label]) => <Link key={path} href={`/vendor/${path}`}>{label}</Link>)}
      </nav>
      {children}
    </>
  );
}