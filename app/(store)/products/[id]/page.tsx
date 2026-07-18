import { notFound } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import ProductActions from "@/components/ProductActions";

export const revalidate = 10;

export default async function ProductPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: product } = await supabase
    .from("products")
    .select("*, categories(name, slug)")
    .eq("id", params.id)
    .eq("is_active", true)
    .single();

  if (!product) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid lg:grid-cols-2 gap-12">
        {/* IMAGES */}
        <div className="grid grid-cols-2 gap-3">
          {(product.images?.length ? product.images : ["/placeholder.svg"]).map(
            (img: string, idx: number) => (
              <div key={idx} className={`relative aspect-[3/4] bg-clay/20 ${idx === 0 ? "col-span-2" : ""}`}>
                <Image src={img} alt={`${product.name} ${idx + 1}`} fill className="object-cover" priority={idx === 0} />
              </div>
            )
          )}
        </div>

        {/* DETAILS */}
        <div>
          {product.categories?.name && <p className="eyebrow mb-2">{product.categories.name}</p>}
          <h1 className="font-display italic text-4xl mb-4">{product.name}</h1>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-2xl font-medium">₹{product.price.toLocaleString("en-IN")}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-stone line-through">
                ₹{product.compare_at_price.toLocaleString("en-IN")}
              </span>
            )}
          </div>
          <p className="text-stone leading-relaxed mb-8">{product.description}</p>

          <ProductActions product={product as any} />
        </div>
      </div>
    </div>
  );
}
