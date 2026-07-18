import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id,name,slug,image_url,sort_order")
    .order("sort_order");
  const { data: settings } = await supabase.from("store_settings").select("*").single();

  return (
    <>
      <Navbar categories={categories || []} storeName={settings?.store_name || "ThreadHouse"} />
      <main className="min-h-screen">{children}</main>
      <Footer settings={settings} categories={categories || []} />
    </>
  );
}
