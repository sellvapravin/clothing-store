import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function SuccessPage({ searchParams }: { searchParams: { order?: string } }) {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
      <CheckCircle2 size={56} className="mx-auto text-maroon mb-6" />
      <h1 className="font-display italic text-3xl mb-3">Order Confirmed</h1>
      <p className="text-stone mb-2">Thank you — your payment was successful.</p>
      {searchParams.order && (
        <p className="text-sm mb-8">
          Order Number: <span className="font-medium">{searchParams.order}</span>
        </p>
      )}
      <Link href="/" className="btn-primary">
        Continue Shopping
      </Link>
    </div>
  );
}
