import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateProduct } from "@/features/products/actions";
import { getCurrentVendor } from "@/features/vendors/current-vendor";
import { ProductForm } from "@/components/vendor/ProductForm";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vendor = await getCurrentVendor();
  const product = await prisma.product.findFirst({ where: { id, vendorId: vendor.id } });
  if (!product || product.status === "ARCHIVED") notFound();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <main className="container" style={{ padding: "36px 0" }}>
      <Link href="/vendor/products" className="muted">← Products</Link>
      <h1 className="section-title" style={{ marginTop: 16 }}>Edit product</h1>
      {product.status === "APPROVED" && <p>Saving takes this product offline until it is approved again.</p>}
      <ProductForm action={updateProduct.bind(null, product.id)} categories={categories} product={product} submitLabel="Save changes" />
    </main>
  );
}