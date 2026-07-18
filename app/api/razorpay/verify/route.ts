import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createServiceClient } from "@/lib/supabase/server";

// Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature,
//         items, shipping_address, subtotal, shipping_fee, total }
//
// This is the ONLY place an order is written as "paid". It:
// 1. Verifies the HMAC signature Razorpay sent back (proves the
//    payment is genuine and wasn't tampered with client-side).
// 2. Saves the order + payment row.
// 3. Decrements stock for every purchased item.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
      shipping_address,
      subtotal,
      shipping_fee,
      total,
    } = body;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: "Payment signature verification failed" }, { status: 400 });
    }

    const supabase = createServiceClient();

    // Upsert the customer by phone (simple, no-login guest checkout)
    const { data: existingCustomer } = await supabase
      .from("customers")
      .select("id")
      .eq("phone", shipping_address.phone)
      .maybeSingle();

    let customerId = existingCustomer?.id;
    if (!customerId) {
      const { data: newCustomer, error: custErr } = await supabase
        .from("customers")
        .insert({
          full_name: shipping_address.full_name,
          phone: shipping_address.phone,
          email: shipping_address.email || null,
          address_line: shipping_address.address_line,
          city: shipping_address.city,
          state: shipping_address.state,
          pincode: shipping_address.pincode,
        })
        .select("id")
        .single();
      if (custErr) throw custErr;
      customerId = newCustomer.id;
    }

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        customer_id: customerId,
        items,
        subtotal,
        shipping_fee,
        total,
        shipping_address,
        status: "pending",
        payment_status: "paid",
        razorpay_order_id,
        razorpay_payment_id,
      })
      .select("*")
      .single();
    if (orderErr) throw orderErr;

    await supabase.from("payments").insert({
      order_id: order.id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount: total,
      status: "paid",
      raw_response: body,
    });

    // Reduce stock for every item purchased
    for (const item of items) {
      await supabase.rpc("decrement_stock", { p_product_id: item.product_id, p_qty: item.qty });
    }

    return NextResponse.json({ success: true, order_number: order.order_number, order_id: order.id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Verification failed" }, { status: 400 });
  }
}
