import { getCurrentVendor } from "@/features/vendors/current-vendor";
import { saveSettings } from "@/features/vendors/actions";
import s from "@/components/admin/admin.module.css";

export default async function VendorSettings() {
  const v = await getCurrentVendor();
  const field = { display: "grid", gap: 4 };

  return (
    <main className={`container ${s.page}`}>
      <h1 className="section-title">Store settings</h1>
      <form action={saveSettings} style={{ display: "grid", gap: 16, maxWidth: 480 }}>
        <label style={field}>Store name<input name="storeName" required defaultValue={v.storeName} /></label>
        <label style={field}>Description<textarea name="description" rows={4} defaultValue={v.description ?? ""} /></label>
        <label style={field}>GSTIN (optional)<input name="gstNumber" maxLength={15} defaultValue={v.gstNumber ?? ""} /></label>
        <button className={s.button}>Save changes</button>
      </form>
    </main>
  );
}