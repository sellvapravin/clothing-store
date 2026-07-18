"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/lib/cart-store";
import type { Category } from "@/types";

export default function Navbar({
  categories,
  storeName,
}: {
  categories: Category[];
  storeName: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const items = useCart((s) => s.items);
  const cartCount = items.reduce((n, i) => n + i.qty, 0);
  const router = useRouter();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setMenuOpen(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur border-b border-stone/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <button className="lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link href="/" className="font-display italic text-2xl tracking-tight shrink-0">
            {storeName}
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-xs tracking-widest2 uppercase">
            {categories.slice(0, 8).map((c) => (
              <Link key={c.id} href={`/categories/${c.slug}`} className="hover:text-maroon transition-colors">
                {c.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <form onSubmit={handleSearch} className="hidden md:flex items-center border-b border-stone/40 focus-within:border-ink">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                className="bg-transparent text-sm px-2 py-1.5 w-40 focus:outline-none"
              />
              <button type="submit" aria-label="Search">
                <Search size={16} />
              </button>
            </form>
            <Link href="/search" className="md:hidden" aria-label="Search">
              <Search size={20} />
            </Link>
            <Link href="/cart" className="relative" aria-label="Cart">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-maroon text-ivory text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {menuOpen && (
          <nav className="lg:hidden flex flex-col gap-3 pb-6 text-sm uppercase tracking-wide">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/categories/${c.slug}`}
                onClick={() => setMenuOpen(false)}
                className="py-1"
              >
                {c.name}
              </Link>
            ))}
            <Link href="/contact" onClick={() => setMenuOpen(false)} className="py-1">
              Contact
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
