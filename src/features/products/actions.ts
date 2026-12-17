"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentVendor } from "@/features/vendors/current-vendor";

const LIST = "/vendor/products";
const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

function readStock(form: FormData) {
  const raw = text(form, "stock");
  const stock = Number(raw);
  if (!raw || !Number.isInteger(stock) || stock < 0) throw new Error("Stock must be 0 or more");
  return stock;
}

function readDetails(form: FormData) {
  const name = text(form, "name");
  const description = text(form, "description");
  const pricePaise = Math.round(Number(text(form, "price")) * 100);
  const imageUrl = text(form, "imageUrl");
  if (!name || !description) throw new Error("Name and description are required");
  if (!Number.isInteger(pricePaise) || pricePaise <= 0) throw new Error("Enter a valid price");
  if (imageUrl && !imageUrl.startsWith("https://")) throw new Error("Image URL must start with https://");

  return {
    name,
    description,
    pricePaise,
    imageUrl: imageUrl || null,
    sku: text(form, "sku") || null,
  };
}

// Uses the chosen category, or finds or creates the one the vendor typed.
async function resolveCategory(form: FormData) {
  const typed = text(form, "newCategory").replace(/\s+/g, " ");
  if (typed) {
    const slug = typed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!slug || typed.length > 40) throw new Error("Category names use letters and numbers, up to 40 characters");
    const existing = await prisma.category.findFirst({
      where: { OR: [{ slug }, { name: { equals: typed, mode: "insensitive" } }] },
    });
    return (existing ?? (await prisma.category.create({ data: { name: typed, slug } }))).id;
  }
  const id = text(form, "categoryId");
  if (!id) return null;
  return (await prisma.category.findUnique({ where: { id } }))?.id ?? null;
}

export async function createProduct(form: FormData) {
  const vendor = await getCurrentVendor();
  const details = readDetails(form);
  const base = details.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";

  await prisma.product.create({
    data: {
      ...details,
      categoryId: await resolveCategory(form),
      vendorId: vendor.id,
      slug: `${base}-${randomUUID().slice(0, 8)}`,
      stock: readStock(form),
      status: "DRAFT", // the schema default is PENDING, so set it explicitly
    },
  });
  revalidatePath(LIST);
  redirect(LIST);
}

export async function updateProduct(id: string, form: FormData) {
  const vendor = await getCurrentVendor();
  const product = await prisma.product.findFirst({ where: { id, vendorId: vendor.id } });
  if (!product || product.status === "ARCHIVED") throw new Error("Product cannot be edited");

  // Changes to a live product need review again.
  const status =
    product.status !== "APPROVED" ? product.status : vendor.status === "APPROVED" ? "PENDING" : "DRAFT";

  await prisma.product.update({ where: { id }, data: { ...readDetails(form), categoryId: await resolveCategory(form), status } });
  revalidatePath(LIST);
  redirect(LIST);
}

export async function updateStock(id: string, form: FormData) {
  const vendor = await getCurrentVendor();
  await prisma.product.updateMany({ where: { id, vendorId: vendor.id }, data: { stock: readStock(form) } });
  revalidatePath(LIST);
}

export async function submitForReview(id: string) {
  const vendor = await getCurrentVendor();
  if (vendor.status !== "APPROVED") throw new Error("Your store is not approved yet");
  await prisma.product.updateMany({
    where: { id, vendorId: vendor.id, status: { in: ["DRAFT", "REJECTED"] } },
    data: { status: "PENDING" },
  });
  revalidatePath(LIST);
}

// Archive instead of delete, because order items refer to products.
export async function archiveProduct(id: string) {
  const vendor = await getCurrentVendor();
  await prisma.product.updateMany({ where: { id, vendorId: vendor.id }, data: { status: "ARCHIVED" } });
  revalidatePath(LIST);
}

export async function restoreProduct(id: string) {
  const vendor = await getCurrentVendor();
  await prisma.product.updateMany({
    where: { id, vendorId: vendor.id, status: "ARCHIVED" },
    data: { status: "DRAFT" },
  });
  revalidatePath(LIST);
}