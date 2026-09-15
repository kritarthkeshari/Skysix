import { Loader2 } from "lucide-react";

// Root-level loading UI: Next.js wraps every route's page.tsx (this one and any
// nested route without its own more specific loading.tsx) in a Suspense boundary
// using this file, so force-dynamic pages (/, /products, /specs, /about) show
// this instantly on navigation instead of a blank screen while data loads.
export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-b from-[#6b9eda] via-[#9dbce4] to-[#e6f0fa]">
      <Loader2 size={32} className="text-white animate-spin" strokeWidth={1.75} aria-label="Loading" />
    </div>
  );
}
