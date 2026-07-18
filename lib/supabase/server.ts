import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Standard client — respects RLS, used for anything tied to the
// signed-in user (admin session checks, customer's own orders).
export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // called from a Server Component with no write access — safe to ignore
          }
        },
        remove(name: string, options: any) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            // safe to ignore, see above
          }
        },
      },
    }
  );
}

// Service-role client — BYPASSES ROW LEVEL SECURITY.
// Only ever use this inside trusted server code (API routes) for
// writing orders/payments and decrementing stock after a verified
// Razorpay payment. Never import this into client components.
export function createServiceClient() {
  const { createClient: createSupabaseClient } = require("@supabase/supabase-js");
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
