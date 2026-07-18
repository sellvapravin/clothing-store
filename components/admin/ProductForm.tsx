"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import type { Category, Product } from "@/types";

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];

export default function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const router = useRouter();
  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(product?.price?.toString() || "");
  const [compareAtPrice, setCompareAtPrice] = useState(product?.compare_at_price?.toString() || "");
  const [categoryId, setCategoryId] = useState(product?.category_id || categories[0]?.id || "");
  const [sizes, setSizes] = useState<string[]>(product?.sizes || []);
  const [colors, setColors] = useState(product?.colors?.join(", ") || "");
  const [stock, setStock] = useState(product?.stock?.toString() || "0");
  const [lowStockThreshold, setLowStockThreshold] = useState(
    product?.low_stock_threshold?.toString() || "5"
  );
  const [images, setImages] = useState<string[]>(product?.images || []);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured || false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleSize(s: string) {
    setSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    setError("");
    const supabase = createClient();

    for (const file of Array.from(files)) {
      const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
      const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file);
      if (uploadError) {
        setError(uploadError.message);
        continue;
      }
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setImages((prev) => [...prev, data.publicUrl]);
    }
    setUploading(false);
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((i) => i !== url));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !price || !categoryId) {
      setError("Name, price and category are required.");
      return;
    }
    setSaving(true);
    const supabase = createClient();

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const payload = {
      name: name.trim(),
      slug: product ? product.slug : `${slug}-${Date.now().toString().slice(-5)}`,
      description,
      price: Number(price),
      compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
      category_id: categoryId,
      sizes,
      colors: colors.split(",").map((c) => c.trim()).filter(Boolean),
      stock: Number(stock),
      low_stock_threshold: Number(lowStockThreshold),
      images,
      is_featured: isFeatured,
      is_active: true,
    };

    const { error: saveError } = product
      ? await supabase.from("products").update(payload).eq("id", product.id)
      : await supabase.from("products").insert(payload);

    setSaving(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Product Name</label>
        <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Description</label>
        <textarea
          className="input-field min-h-[100px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Price (₹)</label>
          <input type="number" className="input-field" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Compare-at Price (₹)</label>
          <input
            type="number"
            className="input-field"
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Category</label>
        <select className="input-field" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Sizes</label>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => toggleSize(s)}
              className={`px-3 py-1 text-sm border ${
                sizes.includes(s) ? "border-ink bg-ink text-ivory" : "border-stone/40"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">
          Colours (comma separated)
        </label>
        <input className="input-field" value={colors} onChange={(e) => setColors(e.target.value)} placeholder="Black, Olive, Navy" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Stock Quantity</label>
          <input type="number" className="input-field" value={stock} onChange={(e) => setStock(e.target.value)} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Low Stock Alert Threshold</label>
          <input
            type="number"
            className="input-field"
            value={lowStockThreshold}
            onChange={(e) => setLowStockThreshold(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Images</label>
        <input type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} />
        {uploading && <p className="text-xs text-stone mt-2">Uploading…</p>}
        <div className="flex flex-wrap gap-3 mt-3">
          {images.map((img) => (
            <div key={img} className="relative w-20 h-24 bg-clay/20">
              <Image src={img} alt="" fill className="object-cover" />
              <button
                type="button"
                onClick={() => removeImage(img)}
                className="absolute -top-2 -right-2 bg-maroon text-ivory w-5 h-5 rounded-full text-xs"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
        Feature on homepage
      </label>

      {error && <p className="text-maroon text-sm">{error}</p>}

      <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
        {saving ? "Saving…" : product ? "Save Changes" : "Add Product"}
      </button>
    </form>
  );
}
