import { createClient } from "@/lib/supabase/server";
import OrderRow from "@/components/admin/OrderRow";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*, customers(full_name, phone, email, city, state)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display italic text-3xl mb-8">Orders</h1>

      <div className="border border-stone/20 divide-y divide-stone/10">
        {(orders || []).map((order: any) => (
          <OrderRow key={order.id} order={order} />
        ))}
        {(!orders || orders.length === 0) && <p className="p-6 text-stone text-sm">No orders yet.</p>}
      </div>
    </div>
  );
}
