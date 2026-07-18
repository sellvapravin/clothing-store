"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-store";
import type { Product } from "@/types";

export default function ProductActions({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes?.[0] || "");
  const [color, setColor] = useState(product.colors?.[0] || "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCart((s) => s.addItem);
  const router = useRouter();
  const outOfStock = product.stock <= 0;

  function buildCartItem() {
    return {
      product_id: product.id,
      name: product.name,
      image: product.images?.[0] || "",
      price: product.price,
      size,
      color,
      qty,
      stock: product.stock,
    };
  }

  function handleAddToCart() {
    addItem(buildCartItem());
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function handleBuyNow() {
    addItem(buildCartItem());
    router.push("/checkout");
  }

  return (
    <div className="space-y-6">
      {product.sizes?.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-widest2 text-stone mb-2">Size</p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                className={`px-4 py-2 text-sm border ${
                  size === s ? "border-ink bg-ink text-ivory" : "border-stone/40 hover:border-ink"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {product.colors?.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-widest2 text-stone mb-2">Colour</p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`px-4 py-2 text-sm border ${
                  color === c ? "border-ink bg-ink text-ivory" : "border-stone/40 hover:border-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-xs uppercase tracking-widest2 text-stone mb-2">Quantity</p>
        <div className="flex items-center border border-stone/40 w-fit">
          <button className="px-4 py-2" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            −
          </button>
          <span className="px-4">{qty}</span>
          <button
            className="px-4 py-2"
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
          >
            +
          </button>
        </div>
        <p className="text-xs text-stone mt-2">
          {outOfStock ? "Out of stock" : `${product.stock} in stock`}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button onClick={handleAddToCart} disabled={outOfStock} className="btn-outline flex-1 disabled:opacity-40 disabled:cursor-not-allowed">
          {added ? "Added ✓" : "Add to Cart"}
        </button>
        <button onClick={handleBuyNow} disabled={outOfStock} className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed">
          Buy Now
        </button>
      </div>
    </div>
  );
}
