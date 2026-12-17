import Link from "next/link";
import type { VendorModule } from "./modules";

export function ModuleCard({ title, description, status, href }: VendorModule) {
  const content = (
    <>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      <p className="muted" style={{ fontSize: 13 }}>{description}</p>
      {status === "scaffold" && <span className="pill">Coming soon</span>}
    </>
  );

  if (status === "live" && href) {
    return (
      <Link href={href} className="card" style={{ display: "block", padding: 20 }}>
        {content}
      </Link>
    );
  }

  return <div className="card" style={{ padding: 20 }}>{content}</div>;
}