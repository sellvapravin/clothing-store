import Razorpay from "razorpay";

// Server-only. Payments settle directly into the business owner's
// Razorpay account because these are the OWNER's own API keys
// (set in .env / Vercel env vars) — there is no marketplace/split
// routing involved, so funds never pass through a third party.
export const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});
