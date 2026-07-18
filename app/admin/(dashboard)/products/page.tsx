import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const supabase = createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display italic text-3xl">Products</h1>
        <Link href="/admin/products/new" className="btn-primary">
          + Add Product
        </Link>
      </div>

      <div className="border border-stone/20 divide-y divide-stone/10">
        {(products || []).map((p: any) => (
          <div key={p.id} className="flex items-center gap-4 p-4">
            <div className="relative w-14 h-16 bg-clay/20 shrink-0">
              {p.images?.[0] && <Image src={p.images[0]} alt={p.name} fill className="object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{p.name}</p>
              <p className="text-xs text-stone">{p.categories?.name || "Uncategorised"}</p>
            </div>
            <p className="text-sm w-20">₹{p.price}</p>
            <p className={`text-sm w-24 ${p.stock <= 0 ? "text-maroon" : p.stock <= p.low_stock_threshold ? "text-marigold" : ""}`}>
              {p.stock <= 0 ? "Out of stock" : `${p.stock} in stock`}
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <Link href={`/admin/products/${p.id}`} className="text-sm underline">
                Edit
              </Link>
              <DeleteProductButton productId={p.id} />
            </div>
          </div>
        ))}
        {(!products || products.length === 0) && (
          <p className="p-6 text-stone text-sm">No products yet. Add your first one.</p>
        )}
      </div>
    </div>
  );
}
