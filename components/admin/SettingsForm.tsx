"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import type { StoreSettings } from "@/types";

export default function SettingsForm({ settings }: { settings: StoreSettings | null }) {
  const [storeName, setStoreName] = useState(settings?.store_name || "");
  const [storeAddress, setStoreAddress] = useState(settings?.store_address || "");
  const [contactNumber, setContactNumber] = useState(settings?.contact_number || "");
  const [contactEmail, setContactEmail] = useState(settings?.contact_email || "");
  const [bannerHeading, setBannerHeading] = useState(settings?.banner_heading || "");
  const [bannerSubheading, setBannerSubheading] = useState(settings?.banner_subheading || "");
  const [bannerImage, setBannerImage] = useState(settings?.banner_image_url || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleBannerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const supabase = createClient();
    const path = `banner-${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file);
    setUploading(false);
    if (uploadError) {
      setError(uploadError.message);
      return;
    }
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    setBannerImage(data.publicUrl);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const supabase = createClient();
    const { error: saveError } = await supabase
      .from("store_settings")
      .update({
        store_name: storeName,
        store_address: storeAddress,
        contact_number: contactNumber,
        contact_email: contactEmail,
        banner_heading: bannerHeading,
        banner_subheading: bannerSubheading,
        banner_image_url: bannerImage,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    setSaving(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    router.refresh();
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-xl">
      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Store Name</label>
        <input className="input-field" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Store Address</label>
        <textarea className="input-field" value={storeAddress} onChange={(e) => setStoreAddress(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Contact Number</label>
          <input className="input-field" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Contact Email</label>
          <input className="input-field" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
        </div>
      </div>

      <hr className="border-stone/20" />

      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Homepage Banner Heading</label>
        <input className="input-field" value={bannerHeading} onChange={(e) => setBannerHeading(e.target.value)} />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Homepage Banner Subheading</label>
        <input className="input-field" value={bannerSubheading} onChange={(e) => setBannerSubheading(e.target.value)} />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wide text-stone mb-1 block">Banner Image</label>
        <input type="file" accept="image/*" onChange={handleBannerUpload} disabled={uploading} />
        {uploading && <p className="text-xs text-stone mt-2">Uploading…</p>}
        {bannerImage && (
          <div className="relative w-40 h-24 mt-3 bg-clay/20">
            <Image src={bannerImage} alt="Banner preview" fill className="object-cover" />
          </div>
        )}
      </div>

      {error && <p className="text-maroon text-sm">{error}</p>}

      <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
        {saving ? "Saving…" : saved ? "Saved ✓" : "Save Settings"}
      </button>
    </form>
  );
}
