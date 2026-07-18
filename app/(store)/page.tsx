import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = createClient();

  const [{ data: settings }, { data: categories }, { data: featured }] = await Promise.all([
    supabase.from("store_settings").select("*").single(),
    supabase.from("categories").select("*").order("sort_order"),
    supabase
      .from("products")
      .select("*, categories(name)")
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  return (
    <div>
      {/* HERO */}
      <section className="relative bg-ink text-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center min-h-[70vh]">
          <div className="py-20">
            <p className="eyebrow text-marigold mb-5">Autumn / Winter Drop</p>
            <h1 className="font-display italic text-5xl sm:text-6xl leading-[1.05] mb-6">
              {settings?.banner_heading || "New Season, New Streetwear"}
            </h1>
            <p className="text-clay text-lg mb-8 max-w-md">
              {settings?.banner_subheading || "Premium fits, made for the everyday grind."}
            </p>
            <Link href="/categories/hoodies" className="btn-primary bg-marigold text-ink hover:bg-ivory">
              Shop the Drop
            </Link>
          </div>
          <div className="relative h-72 lg:h-full w-full">
            {settings?.banner_image_url ? (
              <Image
                src={settings.banner_image_url}
                alt="Featured collection"
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-maroon via-ink to-ink" />
            )}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="eyebrow mb-2">Shop by Category</p>
            <h2 className="font-display italic text-3xl">Find your fit</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(categories || []).map((c) => (
            <Link key={c.id} href={`/categories/${c.slug}`} className="group relative aspect-square overflow-hidden bg-clay/20">
              {c.image_url ? (
                <Image
                  src={c.image_url}
                  alt={c.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-stone/20" />
              )}
              <div className="absolute inset-0 bg-ink/30 group-hover:bg-ink/50 transition-colors flex items-end p-4">
                <span className="text-ivory text-sm uppercase tracking-widest2">{c.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="eyebrow mb-2">Fresh In</p>
            <h2 className="font-display italic text-3xl">Latest Arrivals</h2>
          </div>
        </div>
        {featured && featured.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p as any} />
            ))}
          </div>
        ) : (
          <p className="text-stone">No products yet — add some from the admin dashboard.</p>
        )}
      </section>
    </div>
  );
}
