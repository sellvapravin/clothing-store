"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { OrderStatus } from "@/types";

const STATUS_OPTIONS: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "cancelled"];

export default function OrderRow({ order }: { order: any }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  async function updateStatus(newStatus: OrderStatus) {
    setUpdating(true);
    const supabase = createClient();
    const { error } = await supabase.from("orders").update({ status: newStatus }).eq("id", order.id);
    setUpdating(false);
    if (error) {
      alert(error.message);
      return;
    }
    setStatus(newStatus);
    router.refresh();
  }

  const statusColor: Record<OrderStatus, string> = {
    pending: "text-stone",
    processing: "text-marigold",
    shipped: "text-marigold",
    delivered: "text-green-700",
    cancelled: "text-maroon",
  };

  return (
    <div className="p-4">
      <button className="w-full flex items-center justify-between text-left" onClick={() => setOpen(!open)}>
        <div>
          <p className="font-medium">{order.order_number}</p>
          <p className="text-xs text-stone">{new Date(order.created_at).toLocaleString("en-IN")}</p>
        </div>
        <p className="text-sm">{order.customers?.full_name}</p>
        <p className="text-sm">₹{Number(order.total).toLocaleString("en-IN")}</p>
        <p className={`text-sm capitalize ${order.payment_status === "paid" ? "text-green-700" : "text-maroon"}`}>
          {order.payment_status}
        </p>
        <p className={`text-sm capitalize ${statusColor[status]}`}>{status}</p>
      </button>

      {open && (
        <div className="mt-4 grid md:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="font-medium mb-2">Customer Details</p>
            <p>{order.shipping_address?.full_name}</p>
            <p>{order.shipping_address?.phone}</p>
            <p>{order.customers?.email}</p>
            <p>
              {order.shipping_address?.address_line}, {order.shipping_address?.city},{" "}
              {order.shipping_address?.state} - {order.shipping_address?.pincode}
            </p>
          </div>
          <div>
            <p className="font-medium mb-2">Items</p>
            <ul className="space-y-1">
              {(order.items || []).map((item: any, idx: number) => (
                <li key={idx}>
                  {item.name} · {item.size} / {item.color} × {item.qty} — ₹{item.price * item.qty}
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-2 flex items-center gap-3">
            <span className="text-xs uppercase tracking-wide text-stone">Update Status:</span>
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                disabled={updating}
                onClick={() => updateStatus(s)}
                className={`px-3 py-1 text-xs border capitalize ${
                  status === s ? "border-ink bg-ink text-ivory" : "border-stone/40"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
