import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createProduct } from "@/features/products/actions";
import { getCurrentVendor } from "@/features/vendors/current-vendor";
import { ProductForm } from "@/components/vendor/ProductForm";

export default async function NewProduct() {
  await getCurrentVendor();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <main className="container" style={{ padding: "36px 0" }}>
      <Link href="/vendor/products" className="muted">← Products</Link>
      <h1 className="section-title" style={{ marginTop: 16 }}>Add product</h1>
      <ProductForm action={createProduct} categories={categories} submitLabel="Save as draft" />
    </main>
  );
}