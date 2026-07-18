import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const supabase = createClient();
  const { data: settings } = await supabase.from("store_settings").select("*").single();

  return (
    <div>
      <h1 className="font-display italic text-3xl mb-8">Store Settings</h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
