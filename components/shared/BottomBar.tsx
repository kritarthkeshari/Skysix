import Link from "next/link";

export default function BottomBar() {
  return (
    <div className="fixed bottom-[calc(7rem+env(safe-area-inset-bottom))] md:bottom-6 left-1/2 -translate-x-1/2 z-40">
      <div className="bg-white/90 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.12)] rounded-full p-1.5 flex items-center gap-2">
        <Link
          href="/specs"
          className="text-[#3b82f6] hover:text-blue-700 text-xs md:text-sm font-medium px-4 md:px-6 py-2 rounded-full transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
        >
          Technical Specs
        </Link>
        <Link
          href="/products"
          className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-xs md:text-sm font-medium px-4 md:px-6 py-2 rounded-full transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
        >
          Shop Now
        </Link>
      </div>
    </div>
  );
}
