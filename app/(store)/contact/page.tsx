import { Phone, Mail, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

export default async function ContactPage() {
  const supabase = createClient();
  const { data: settings } = await supabase.from("store_settings").select("*").single();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="eyebrow mb-2">Get in Touch</p>
      <h1 className="font-display italic text-4xl mb-10">Contact {settings?.store_name || "Us"}</h1>

      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <MapPin className="mt-1 text-maroon" size={20} />
          <div>
            <p className="font-medium">Address</p>
            <p className="text-stone">{settings?.store_address || "Address coming soon."}</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <Phone className="mt-1 text-maroon" size={20} />
          <div>
            <p className="font-medium">Phone</p>
            <p className="text-stone">{settings?.contact_number || "—"}</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <Mail className="mt-1 text-maroon" size={20} />
          <div>
            <p className="font-medium">Email</p>
            <p className="text-stone">{settings?.contact_email || "—"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
