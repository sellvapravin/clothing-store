"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCart } from "@/lib/cart-store";

type Address = {
  full_name: string;
  phone: string;
  email: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
};

const emptyAddress: Address = {
  full_name: "",
  phone: "",
  email: "",
  address_line: "",
  city: "",
  state: "",
  pincode: "",
};

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = subtotal();
  const shipping = total >= 1999 || total === 0 ? 0 : 99;

  function updateField(field: keyof Address, value: string) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  function isValid() {
    return (
      address.full_name.trim() &&
      /^[6-9]\d{9}$/.test(address.phone.trim()) &&
      address.address_line.trim() &&
      address.city.trim() &&
      address.state.trim() &&
      /^\d{6}$/.test(address.pincode.trim())
    );
  }

  async function handlePay() {
    setError("");
    if (!isValid()) {
      setError("Please fill in a valid name, 10-digit phone number, address, city, state and 6-digit pincode.");
      return;
    }
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);
    try {
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, shipping_address: address }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || "Could not start payment");

      const rzp = new window.Razorpay({
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "ThreadHouse",
        description: "Order Payment",
        order_id: orderData.razorpay_order_id,
        prefill: {
          name: address.full_name,
          contact: address.phone,
          email: address.email,
        },
        theme: { color: "#0B0B0C" },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                items: orderData.verified_items,
                shipping_address: address,
                subtotal: orderData.subtotal,
                shipping_fee: orderData.shipping_fee,
                total: orderData.total,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verifyData.error || "Payment verification failed");

            clear();
            router.push(`/checkout/success?order=${verifyData.order_number}`);
          } catch (err: any) {
            setError(err.message || "Something went wrong confirming your payment.");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });

      rzp.open();
    } catch (err: any) {
      setError(err.message || "Could not start payment");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <h1 className="font-display italic text-4xl mb-10">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-medium mb-2">Shipping Details</h2>
          <input
            className="input-field"
            placeholder="Full Name"
            value={address.full_name}
            onChange={(e) => updateField("full_name", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              className="input-field"
              placeholder="Phone Number"
              value={address.phone}
              onChange={(e) => updateField("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
            />
            <input
              className="input-field"
              placeholder="Email (optional)"
              value={address.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </div>
          <input
            className="input-field"
            placeholder="Address Line (House no, Street, Area)"
            value={address.address_line}
            onChange={(e) => updateField("address_line", e.target.value)}
          />
          <div className="grid grid-cols-3 gap-4">
            <input
              className="input-field"
              placeholder="City"
              value={address.city}
              onChange={(e) => updateField("city", e.target.value)}
            />
            <input
              className="input-field"
              placeholder="State"
              value={address.state}
              onChange={(e) => updateField("state", e.target.value)}
            />
            <input
              className="input-field"
              placeholder="Pincode"
              value={address.pincode}
              onChange={(e) => updateField("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </div>
          {error && <p className="text-maroon text-sm">{error}</p>}
        </div>

        <div className="border border-stone/20 p-6 h-fit">
          <h2 className="font-medium mb-4">Order Summary</h2>
          {items.map((item) => (
            <div key={`${item.product_id}-${item.size}-${item.color}`} className="flex justify-between text-sm mb-2">
              <span className="text-stone">
                {item.name} × {item.qty}
              </span>
              <span>₹{(item.price * item.qty).toLocaleString("en-IN")}</span>
            </div>
          ))}
          <div className="flex justify-between text-sm mt-4 mb-2">
            <span className="text-stone">Shipping</span>
            <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
          </div>
          <div className="flex justify-between font-medium text-lg border-t border-stone/20 pt-4 mb-6">
            <span>Total</span>
            <span>₹{(total + shipping).toLocaleString("en-IN")}</span>
          </div>
          <button onClick={handlePay} disabled={loading} className="btn-primary w-full disabled:opacity-50">
            {loading ? "Processing…" : "Pay with Razorpay"}
          </button>
          <p className="text-xs text-stone mt-3 text-center">Secure payment · UPI, Cards, Netbanking</p>
        </div>
      </div>
    </div>
  );
}
