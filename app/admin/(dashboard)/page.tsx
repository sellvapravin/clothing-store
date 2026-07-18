import { createClient } from "@/lib/supabase/server";

function startOfDay() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}
function startOfWeek() {
  const d = new Date();
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}
function startOfMonth() {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export default async function AdminDashboardPage() {
  const supabase = createClient();

  const paidFilter = supabase.from("orders").select("total, created_at, items").eq("payment_status", "paid");

  const [{ data: allPaidOrders }, { data: allOrders }, { data: products }] = await Promise.all([
    paidFilter,
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id, name, stock, low_stock_threshold, images"),
  ]);

  const totalOrdersCount = (allOrders as any)?.length ?? 0;
  const totalRevenue = (allPaidOrders || []).reduce((sum, o: any) => sum + Number(o.total), 0);

  const today = startOfDay();
  const week = startOfWeek();
  const month = startOfMonth();

  const todaySales = (allPaidOrders || [])
    .filter((o: any) => o.created_at >= today)
    .reduce((sum, o: any) => sum + Number(o.total), 0);
  const weekSales = (allPaidOrders || [])
    .filter((o: any) => o.created_at >= week)
    .reduce((sum, o: any) => sum + Number(o.total), 0);
  const monthSales = (allPaidOrders || [])
    .filter((o: any) => o.created_at >= month)
    .reduce((sum, o: any) => sum + Number(o.total), 0);

  // Best sellers — tally quantities from order line items
  const salesTally: Record<string, { name: string; qty: number }> = {};
  for (const order of allPaidOrders || []) {
    for (const item of (order as any).items || []) {
      if (!salesTally[item.product_id]) salesTally[item.product_id] = { name: item.name, qty: 0 };
      salesTally[item.product_id].qty += item.qty;
    }
  }
  const bestSellers = Object.values(salesTally)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const lowStock = (products || []).filter((p: any) => p.stock > 0 && p.stock <= p.low_stock_threshold);
  const outOfStock = (products || []).filter((p: any) => p.stock <= 0);

  const stats = [
    { label: "Total Orders", value: totalOrdersCount },
    { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}` },
    { label: "Today's Sales", value: `₹${todaySales.toLocaleString("en-IN")}` },
    { label: "Weekly Sales", value: `₹${weekSales.toLocaleString("en-IN")}` },
    { label: "Monthly Sales", value: `₹${monthSales.toLocaleString("en-IN")}` },
  ];

  return (
    <div>
      <h1 className="font-display italic text-3xl mb-8">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
        {stats.map((s) => (
          <div key={s.label} className="border border-stone/20 p-4">
            <p className="text-xs uppercase tracking-wide text-stone mb-1">{s.label}</p>
            <p className="text-xl font-medium">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="border border-stone/20 p-5">
          <h2 className="font-medium mb-4">Best Selling Products</h2>
          {bestSellers.length === 0 ? (
            <p className="text-sm text-stone">No sales yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {bestSellers.map((p, i) => (
                <li key={i} className="flex justify-between">
                  <span>{p.name}</span>
                  <span className="text-stone">{p.qty} sold</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border border-stone/20 p-5">
          <h2 className="font-medium mb-4 text-marigold">Low Stock Alerts</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-stone">Nothing running low.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {lowStock.map((p: any) => (
                <li key={p.id} className="flex justify-between">
                  <span>{p.name}</span>
                  <span className="text-marigold">{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border border-stone/20 p-5">
          <h2 className="font-medium mb-4 text-maroon">Out of Stock</h2>
          {outOfStock.length === 0 ? (
            <p className="text-sm text-stone">Everything in stock.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {outOfStock.map((p: any) => (
                <li key={p.id}>{p.name}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
