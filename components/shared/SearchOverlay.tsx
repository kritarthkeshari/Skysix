"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, X, Clock, TrendingUp } from "lucide-react";
import { useSearchOverlay } from "@/components/shared/SearchProvider";
import { searchProducts, getPopularProducts } from "@/lib/api/products";
import { formatPrice } from "@/lib/format";
import { Product } from "@/types/product";

const RECENT_KEY = "skyxis-recent-searches";
const MAX_RECENT = 5;

function getRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addRecentSearch(query: string) {
  try {
    const existing = getRecentSearches().filter((q) => q.toLowerCase() !== query.toLowerCase());
    const next = [query, ...existing].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: recent searches just won't persist
  }
}

export default function SearchOverlay() {
  const { isOpen, close } = useSearchOverlay();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [popular, setPopular] = useState<Product[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- panel just opened, load its own state */
    setRecent(getRecentSearches());
    inputRef.current?.focus();
    if (popular.length === 0) {
      getPopularProducts(5)
        .then(setPopular)
        .catch(() => {});
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      /* eslint-disable react-hooks/set-state-in-effect -- reset synced to the query clearing */
      setResults([]);
      setSearched(false);
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    setLoading(true);
    const handle = setTimeout(() => {
      searchProducts(query.trim())
        .then((products) => {
          setResults(products);
          setSearched(true);
        })
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(handle);
  }, [query]);

  function runSearch(q: string) {
    if (!q.trim()) return;
    addRecentSearch(q.trim());
    close();
    router.push(`/products?search=${encodeURIComponent(q.trim())}`);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-70">
      <button
        type="button"
        aria-label="Close search"
        onClick={close}
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        className="animate-popover-in fixed top-24 left-1/2 -translate-x-1/2 w-[92%] max-w-lg bg-white/95 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-2xl max-h-[75vh] overflow-y-auto"
      >
        <div className="w-full px-5 pt-5 pb-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query);
            }}
            className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-full px-4 py-2.5 focus-within:ring-2 focus-within:ring-[#3b82f6]/30"
          >
            <Search size={18} className="text-gray-400 shrink-0" strokeWidth={1.75} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, SKU, brand..."
              className="flex-1 min-w-0 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none bg-transparent"
            />
            <button
              type="button"
              onClick={close}
              aria-label="Close search"
              className="text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-200/60 focus-visible:outline-2 focus-visible:outline-[#3b82f6] shrink-0"
            >
              <X size={16} />
            </button>
          </form>

          <div className="mt-5">
            {query.trim() ? (
              loading ? (
                <p className="text-sm text-gray-400">Searching...</p>
              ) : results.length > 0 ? (
                <div className="flex flex-col gap-3">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100 overflow-hidden">
                    {results.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/products/${p.slug}`}
                        onClick={() => {
                          addRecentSearch(query.trim());
                          close();
                        }}
                        className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 transition-colors"
                      >
                        <div
                          className={`w-12 h-12 rounded-lg shrink-0 overflow-hidden relative ${p.images[0]?.color ?? "bg-gray-100"}`}
                        >
                          {p.images[0]?.src && (
                            <Image
                              src={p.images[0].src}
                              alt={p.images[0].alt}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                          <p className="text-xs text-gray-400">{p.category}</p>
                        </div>
                        <span className="text-sm font-medium text-gray-800 shrink-0">{formatPrice(p.price)}</span>
                      </Link>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => runSearch(query)}
                    className="text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6] px-3 py-2 text-left"
                  >
                    See all results for &ldquo;{query}&rdquo;
                  </button>
                </div>
              ) : searched ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-3">No products found for &ldquo;{query}&rdquo;.</p>
                  <p className="text-sm text-gray-400 mb-4">Try browsing a category instead:</p>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {["Headphones", "Earbuds", "Accessories"].map((c) => (
                      <Link
                        key={c}
                        href={`/products?category=${c}`}
                        onClick={close}
                        className="text-sm font-medium text-[#1b5cb8] bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-full transition-colors"
                      >
                        {c}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null
            ) : (
              <div className="flex flex-col gap-6">
                {recent.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                      <Clock size={13} strokeWidth={2} />
                      Recent Searches
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {recent.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => runSearch(q)}
                          className="text-sm text-gray-600 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-full transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <h3 className="flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                    <TrendingUp size={13} strokeWidth={2} />
                    Popular Right Now
                  </h3>
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100 overflow-hidden">
                    {popular.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/products/${p.slug}`}
                        onClick={close}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:text-[#1b5cb8] hover:bg-gray-50 transition-colors"
                      >
                        <TrendingUp size={15} className="text-gray-300 shrink-0" strokeWidth={2} />
                        <span className="truncate">{p.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
