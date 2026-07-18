import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/types";

export default function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0] || "/placeholder.svg";
  const outOfStock = product.stock <= 0;

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="relative aspect-[3/4] bg-clay/20 overflow-hidden">
        <Image
          src={image}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
        {outOfStock && (
          <span className="absolute top-3 left-3 bg-ink text-ivory text-[10px] uppercase tracking-widest2 px-2 py-1">
            Sold Out
          </span>
        )}
        {!outOfStock && product.stock <= product.low_stock_threshold && (
          <span className="absolute top-3 left-3 bg-marigold text-ink text-[10px] uppercase tracking-widest2 px-2 py-1">
            Low Stock
          </span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium">{product.name}</h3>
          {product.categories?.name && (
            <p className="text-xs text-stone">{product.categories.name}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-medium">₹{product.price.toLocaleString("en-IN")}</p>
          {product.compare_at_price && product.compare_at_price > product.price && (
            <p className="text-xs text-stone line-through">
              ₹{product.compare_at_price.toLocaleString("en-IN")}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
