import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

export default async function CategoriesPage() {
  const supabase = createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("sort_order");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="eyebrow mb-2">Browse</p>
      <h1 className="font-display italic text-4xl mb-10">All Categories</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(categories || []).map((c) => (
          <Link key={c.id} href={`/categories/${c.slug}`} className="group relative aspect-square overflow-hidden bg-clay/20">
            {c.image_url ? (
              <Image src={c.image_url} alt={c.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
            ) : (
              <div className="h-full w-full bg-stone/20" />
            )}
            <div className="absolute inset-0 bg-ink/30 group-hover:bg-ink/50 transition-colors flex items-end p-4">
              <span className="text-ivory text-sm uppercase tracking-widest2">{c.name}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
