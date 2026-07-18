"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart-store";

export default function CartPage() {
  const { items, removeItem, updateQty, subtotal } = useCart();
  const total = subtotal();
  const shipping = total >= 1999 || total === 0 ? 0 : 99;

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h1 className="font-display italic text-3xl mb-4">Your cart is empty</h1>
        <p className="text-stone mb-8">Nothing here yet — go find something you like.</p>
        <Link href="/" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-display italic text-4xl mb-10">Your Cart</h1>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 divide-y divide-stone/20">
          {items.map((item) => (
            <div key={`${item.product_id}-${item.size}-${item.color}`} className="flex gap-4 py-6">
              <div className="relative w-24 h-32 bg-clay/20 shrink-0">
                {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" />}
              </div>
              <div className="flex-1">
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-xs text-stone mt-1">
                      {item.size && `Size: ${item.size}`} {item.color && `· ${item.color}`}
                    </p>
                  </div>
                  <p className="font-medium">₹{(item.price * item.qty).toLocaleString("en-IN")}</p>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border border-stone/40 w-fit">
                    <button
                      className="px-3 py-1"
                      onClick={() => updateQty(item.product_id, item.size, item.color, item.qty - 1)}
                    >
                      −
                    </button>
                    <span className="px-3">{item.qty}</span>
                    <button
                      className="px-3 py-1"
                      onClick={() => updateQty(item.product_id, item.size, item.color, item.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="text-xs uppercase tracking-wide text-stone hover:text-maroon"
                    onClick={() => removeItem(item.product_id, item.size, item.color)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border border-stone/20 p-6 h-fit">
          <h2 className="font-medium mb-4">Order Summary</h2>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-stone">Subtotal</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-sm mb-4">
            <span className="text-stone">Shipping</span>
            <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
          </div>
          <div className="flex justify-between font-medium text-lg border-t border-stone/20 pt-4 mb-6">
            <span>Total</span>
            <span>₹{(total + shipping).toLocaleString("en-IN")}</span>
          </div>
          <Link href="/checkout" className="btn-primary w-full">
            Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
