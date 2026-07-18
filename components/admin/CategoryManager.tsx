"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/types";

export default function CategoryManager({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError("");
    const supabase = createClient();
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const { data, error: insertError } = await supabase
      .from("categories")
      .insert({ name: name.trim(), slug, sort_order: categories.length + 1 })
      .select("*")
      .single();

    setSaving(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setCategories((prev) => [...prev, data]);
    setName("");
    router.refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category? Products in it will become uncategorised.")) return;
    const supabase = createClient();
    const { error: deleteError } = await supabase.from("categories").delete().eq("id", id);
    if (deleteError) {
      alert(deleteError.message);
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    router.refresh();
  }

  return (
    <div className="max-w-xl">
      <form onSubmit={handleAdd} className="flex gap-3 mb-8">
        <input
          className="input-field"
          placeholder="New category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" disabled={saving} className="btn-primary shrink-0 disabled:opacity-50">
          Add
        </button>
      </form>
      {error && <p className="text-maroon text-sm mb-4">{error}</p>}

      <div className="border border-stone/20 divide-y divide-stone/10">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center justify-between p-4">
            <span>{c.name}</span>
            <button onClick={() => handleDelete(c.id)} className="text-sm text-maroon underline">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
