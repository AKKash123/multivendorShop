"use client";

import Link from "next/link";
import Script from "next/script";
import { confirmPayment } from "@/features/payments/payment-actions";
import { type FormEvent, useEffect, useState } from "react";
import { getCartProducts, placeOrder, type CartItem } from "@/features/cart/actions";
import { formatINR } from "@/lib/money";

type Pending = { orderNumber: string; keyId: string; orderId: string; amount: number };
type Response = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window { Razorpay?: new (options: object) => { open(): void } }
}

type Product = Awaited<ReturnType<typeof getCartProducts>>[number];

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  const [pending, setPending] = useState<Pending | null>(null);
  const [paid, setPaid] = useState(false);

  function save(next: CartItem[]) {
    setItems(next);
    localStorage.setItem("cart", JSON.stringify(next));
  }

  useEffect(() => {
    async function load() {
      try {
        setPending(JSON.parse(localStorage.getItem("pendingPayment") ?? "null"));
        const saved: CartItem[] = JSON.parse(localStorage.getItem("cart") ?? "[]");
        const found = await getCartProducts(saved.map((i) => i.productId));
        setProducts(found);
        // Drop unavailable products and limit quantities to current stock.
        save(saved.flatMap((i) => {
          const stock = found.find((p) => p.id === i.productId)?.stock ?? 0;
          return stock > 0 ? [{ ...i, quantity: Math.min(i.quantity, stock, 100) }] : [];
        }));
      } catch {
        setError("Could not load your cart. Reload the page.");
      }
      setLoading(false);
    }
    load();
  }, []);

  const lines = items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? [{ ...item, product }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.pricePaise * l.quantity, 0);
  const setQuantity = (id: string, quantity: number) =>
    save(items.map((i) => (i.productId === id ? { ...i, quantity } : i)));

  function finish(order: string, online: boolean) {
    localStorage.removeItem("pendingPayment");
    setPending(null);
    setPaid(online);
    setOrderNumber(order);
  }

  function pay(p: Pending) {
    setError("");
    if (!window.Razorpay) return setError("Payment window is still loading. Try again.");
    new window.Razorpay({
      key: p.keyId,
      order_id: p.orderId,
      amount: p.amount,
      currency: "INR",
      name: "Shopezzy",
      description: p.orderNumber,
      handler: async (r: Response) => {
        try {
          const { ok } = await confirmPayment(r.razorpay_order_id, r.razorpay_payment_id, r.razorpay_signature);
          if (ok) return finish(p.orderNumber, true);
        } catch {}
        setError("Payment is not confirmed yet. Check My orders before paying again.");
      },
    }).open();
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "");
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const method = submitter?.value === "RAZORPAY" ? "RAZORPAY" : "COD";
    setBusy(true);
    setError("");
    try {
      const result = await placeOrder(
        items,
        { addressName: field("addressName"), addressLine: field("addressLine"), city: field("city"), postalCode: field("postalCode"), location: JSON.parse(localStorage.getItem("deliveryLocation") ?? "null") },
        total,
        method,
      );
      if (result.orderNumber) {
        save([]);
        if (result.razorpay) {
          const next = { orderNumber: result.orderNumber, ...result.razorpay };
          localStorage.setItem("pendingPayment", JSON.stringify(next));
          setPending(next);
          pay(next);
        } else finish(result.orderNumber, false);
      } else setError(result.error ?? "The order could not be placed.");
    } catch {
      setError("Connection problem. Check your orders before trying again.");
    }
    setBusy(false);
  }

  const card = { padding: 24, marginTop: 20 };

  return (
    <main className="container" style={{ padding: "50px 0", maxWidth: 700 }}>
      <Link href="/" className="muted">← Continue shopping</Link>
      <h1 className="section-title" style={{ marginTop: 16 }}>Your shopping cart</h1>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      {error && <p role="alert">{error}</p>}
      {pending && (
        <div className="card" style={card}>
          <p>Order <strong>{pending.orderNumber}</strong> is waiting for payment of {formatINR(pending.amount)}.</p>
          <button type="button" className="btn" onClick={() => pay(pending)}>Pay now</button>
          <p><Link href="/orders">View my orders</Link></p>
          <button type="button" onClick={() => { localStorage.removeItem("pendingPayment"); setPending(null); }}>Hide this reminder</button>
        </div>
      )}

      {orderNumber ? (
        <div className="card" style={card}>
          <h2>Order placed</h2>
          <p>Your order number is <strong>{orderNumber}</strong>. {paid ? "Payment received." : "Pay in cash when it arrives."}</p>
        </div>
      ) : loading ? (
        <p className="muted">Loading your cart…</p>
      ) : lines.length === 0 ? (
        <div className="card" style={card}>
          <p className="muted">Your cart is empty.</p>
          <Link href="/" className="btn">Browse products</Link>
        </div>
      ) : (
        <>
          {lines.map(({ product, quantity }) => (
            <div key={product.id} className="card" style={{ ...card, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
              {product.imageUrl && <img src={product.imageUrl} alt="" width={72} height={72} style={{ objectFit: "cover", borderRadius: 8 }} />}
              <div style={{ flex: "1 1 180px" }}>
                <strong>{product.name}</strong>
                <div className="muted">{formatINR(product.pricePaise)}</div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button type="button" aria-label="Decrease quantity" disabled={busy || quantity <= 1} onClick={() => setQuantity(product.id, quantity - 1)}>−</button>
                <span>{quantity}</span>
                <button type="button" aria-label="Increase quantity" disabled={busy || quantity >= Math.min(product.stock, 100)} onClick={() => setQuantity(product.id, quantity + 1)}>+</button>
                <button type="button" disabled={busy} onClick={() => save(items.filter((i) => i.productId !== product.id))}>Remove</button>
              </div>
            </div>
          ))}

          <form onSubmit={checkout} className="card" style={{ ...card, display: "grid", gap: 12 }}>
            <h2>Delivery address</h2>
            <Link href="/location-demo">Set your location on the map</Link>
            <input name="addressName" placeholder="Full name" aria-label="Full name" required />
            <input name="addressLine" placeholder="House, street, area" aria-label="Address" required />
            <input name="city" placeholder="City" aria-label="City" required />
            <input name="postalCode" placeholder="PIN code" aria-label="PIN code" inputMode="numeric" pattern="\d{6}" required />
            <strong>Total: {formatINR(total)}</strong>
            <button type="submit" value="RAZORPAY" className="btn" disabled={busy || !!pending}>{busy ? "Please wait…" : "Pay online"}</button>
            <button type="submit" value="COD" className="btn" disabled={busy || !!pending}>Cash on delivery</button>
          </form>
        </>
      )}
    </main>
  );
}