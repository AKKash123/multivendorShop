"use client";

import { useState } from "react";

type CartItem = { productId: string; quantity: number };

export function AddToCart({ productId, stock }: { productId: string; stock: number }) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  if (stock < 1) return <p>Out of stock</p>;

  function add() {
    try {
      const saved: CartItem[] = JSON.parse(localStorage.getItem("cart") ?? "[]");
      const current = saved.find((item) => item.productId === productId)?.quantity ?? 0;
      const total = Math.min(stock, current + quantity);
      const others = saved.filter((item) => item.productId !== productId);
      localStorage.setItem("cart", JSON.stringify([...others, { productId, quantity: total }]));
      setMessage(`${total} in cart${total === stock ? " (all available)" : ""}`);
    } catch {
      setMessage("Could not save your cart");
    }
  }

  const step = { width: 32, height: 32, cursor: "pointer" };

  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 12 }}>
      <button type="button" style={step} aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>−</button>
      <span aria-live="polite" style={{ minWidth: 24, textAlign: "center" }}>{quantity}</span>
      <button type="button" style={step} aria-label="Increase quantity" disabled={quantity >= stock} onClick={() => setQuantity(quantity + 1)}>+</button>
      <button type="button" className="primary-button" onClick={add}>Add to cart</button>
      <small role="status">{message}</small>
    </div>
  );
}