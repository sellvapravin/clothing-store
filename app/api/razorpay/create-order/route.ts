import { NextRequest, NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";
import { createServiceClient } from "@/lib/supabase/server";

// Body: { items: CartItem[], shipping_address: {...} }
// 1. Re-checks live stock server-side (never trust the client cart).
// 2. Re-prices from the DB (never trust client-sent prices).
// 3. Creates a Razorpay order for that verified total.
export async function POST(req: NextRequest) {
  try {
    const { items, shipping_address } = await req.json();

    if (!items?.length || !shipping_address) {
      return NextResponse.json({ error: "Missing items or shipping address" }, { status: 400 });
    }

    const supabase = createServiceClient();
    const productIds = items.map((i: any) => i.product_id);

    const { data: products, error } = await supabase
      .from("products")
      .select("id, name, price, stock, images")
      .in("id", productIds);

    if (error) throw error;

    let subtotal = 0;
    const verifiedItems = items.map((item: any) => {
      const product = products.find((p: any) => p.id === item.product_id);
      if (!product) throw new Error(`Product ${item.product_id} not found`);
      if (product.stock < item.qty) {
        throw new Error(`"${product.name}" only has ${product.stock} in stock`);
      }
      subtotal += product.price * item.qty;
      return {
        product_id: product.id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        size: item.size,
        color: item.color,
        qty: item.qty,
      };
    });

    const shipping_fee = subtotal >= 1999 ? 0 : 99;
    const total = subtotal + shipping_fee;

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(total * 100), // paise
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
      notes: { customer_name: shipping_address.full_name, phone: shipping_address.phone },
    });

    return NextResponse.json({
      razorpay_order_id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      verified_items: verifiedItems,
      subtotal,
      shipping_fee,
      total,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Could not create order" }, { status: 400 });
  }
}
