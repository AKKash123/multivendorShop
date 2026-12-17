"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import type { Category, Product } from "@prisma/client";
import s from "./product-form.module.css";

type Props = {
  action: (form: FormData) => Promise<void>;
  categories: Category[];
  product?: Product;
  submitLabel: string;
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={s.submit} disabled={pending}>{pending ? "Saving…" : label}</button>;
}

export function ProductForm({ action, categories, product, submitLabel }: Props) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product ? String(product.pricePaise / 100) : "");
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [failedUrl, setFailedUrl] = useState("");

  const url = imageUrl.trim();
  const showImage = url.startsWith("https://") && url !== failedUrl;
  const amount = Number(price);

  return (
    <form action={action} className={s.layout}>
      <div className={s.panel}>
        <h2>Product details</h2>
        <div className={s.fields}>
          <label className={s.field}>Name
            <input name="name" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className={s.field}>Description
            <textarea name="description" rows={5} required defaultValue={product?.description} />
          </label>

          <div className={s.row}>
            <label className={s.field}>Category
              <select name="categoryId" defaultValue={product?.categoryId ?? ""}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className={s.field}>Or add a new category
              <input name="newCategory" maxLength={40} placeholder="e.g. Handmade candles" />
            </label>
          </div>

          <div className={s.row}>
            <label className={s.field}>Price (₹)
              <input name="price" type="number" min="0.01" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} />
            </label>
            {!product && (
              <label className={s.field}>Stock
                <input name="stock" type="number" min="0" step="1" required />
              </label>
            )}
          </div>

          <label className={s.field}>SKU (optional)
            <input name="sku" maxLength={60} defaultValue={product?.sku ?? ""} />
          </label>
          <label className={s.field}>Image URL
            <input name="imageUrl" type="url" placeholder="https://" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
            <span className={s.hint}>Use a direct link to the picture, ending in .jpg, .png or .webp.</span>
          </label>

          <SubmitButton label={submitLabel} />
        </div>
      </div>

      <aside className={`${s.panel} ${s.preview}`} aria-label="Product preview">
        <h2>Preview</h2>
        <div className={s.frame}>
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={name || "Product preview"} onError={() => setFailedUrl(url)} />
          ) : (
            <span>{url && url !== failedUrl ? "Image links must start with https://" : url ? "This link does not show an image." : "Your product image will appear here."}</span>
          )}
        </div>
        <p className={s.name}>{name || "Product name"}</p>
        <p className={s.price}>{amount > 0 ? amount.toLocaleString("en-IN", { style: "currency", currency: "INR" }) : "Price"}</p>
      </aside>
    </form>
  );
}