import Link from "next/link";
import type { Category, StoreSettings } from "@/types";

export default function Footer({
  settings,
  categories,
}: {
  settings: StoreSettings | null;
  categories: Category[];
}) {
  return (
    <footer className="bg-ink text-ivory mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <h3 className="font-display italic text-2xl mb-3">{settings?.store_name || "ThreadHouse"}</h3>
          <p className="text-sm text-clay leading-relaxed">
            {settings?.store_address || "Made & shipped across India."}
          </p>
        </div>

        <div>
          <p className="eyebrow text-clay mb-4">Shop</p>
          <ul className="space-y-2 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={`/categories/${c.slug}`} className="hover:text-marigold transition-colors">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow text-clay mb-4">Store</p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/contact" className="hover:text-marigold transition-colors">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-marigold transition-colors">
                Your Cart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-clay mb-4">Get in Touch</p>
          <p className="text-sm text-clay">{settings?.contact_number}</p>
          <p className="text-sm text-clay">{settings?.contact_email}</p>
        </div>
      </div>
      <div className="border-t border-ivory/10 py-6 text-center text-xs text-clay">
        © {new Date().getFullYear()} {settings?.store_name || "ThreadHouse"}. All rights reserved.
      </div>
    </footer>
  );
}
