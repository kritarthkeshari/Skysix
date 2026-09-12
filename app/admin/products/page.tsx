"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Search, ImageOff, ExternalLink } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import { useConfirm } from "@/components/admin/ConfirmProvider";
import Pagination from "@/components/admin/Pagination";

const PAGE_SIZE = 20;

interface AdminProduct {
  slug: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: string;
  images?: { src?: string }[];
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const confirm = useConfirm();

  async function load(pageToLoad: number) {
    setLoading(true);
    const data = await apiFetch<{ products: AdminProduct[]; total: number }>(
      `/api/products?admin=true&search=${encodeURIComponent(search)}&page=${pageToLoad}&pageSize=${PAGE_SIZE}`
    );
    setProducts(data.products);
    setTotal(data.total);
    setLoading(false);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by search */
    setPage(1);

    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    if (page === 1) return; // already loaded by the search effect
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by page */
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleDelete(slug: string) {
    if (
      !(await confirm({
        title: "Delete product",
        message: `Delete product "${slug}"? This can't be undone.`,
        danger: true,
      }))
    )
      return;
    await apiFetch(`/api/products/${slug}`, { method: "DELETE" });
    load(page);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-medium text-gray-800">Products</h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} strokeWidth={2} />
          Add Product
        </Link>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or SKU"
          className="w-full bg-white border border-gray-100 rounded-full pl-10 pr-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Image</th>
              <th className="px-6 py-3 font-medium">Product</th>
              <th className="px-6 py-3 font-medium">SKU</th>
              <th className="px-6 py-3 font-medium">Category</th>
              <th className="px-6 py-3 font-medium">Price</th>
              <th className="px-6 py-3 font-medium">Stock</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.slug} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-3">
                  {p.images?.[0]?.src ? (
                    // eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded/local paths, not an optimizable known asset
                    <img
                      src={p.images[0].src}
                      alt=""
                      className="w-10 h-10 rounded-lg object-cover bg-gray-100 border border-gray-100"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300">
                      <ImageOff size={16} strokeWidth={1.5} />
                    </div>
                  )}
                </td>
                <td className="px-6 py-3 font-medium text-gray-800">{p.name}</td>
                <td className="px-6 py-3 text-gray-500 font-mono text-xs">{p.sku}</td>
                <td className="px-6 py-3 text-gray-600">{p.category}</td>
                <td className="px-6 py-3 text-gray-600">{formatPrice(p.price)}</td>
                <td className="px-6 py-3 text-gray-600">{p.stock}</td>
                <td className="px-6 py-3">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${p.status === "active" ? "text-[#10b981] bg-green-50" : "text-gray-400 bg-gray-100"}`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <a
                      href={`/products/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${p.name} on storefront`}
                      className="text-gray-400 hover:text-[#1b5cb8]"
                    >
                      <ExternalLink size={16} strokeWidth={1.75} />
                    </a>
                    <Link
                      href={`/admin/products/${p.slug}/edit`}
                      aria-label={`Edit ${p.name}`}
                      className="text-gray-400 hover:text-[#1b5cb8]"
                    >
                      <Pencil size={16} strokeWidth={1.75} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.slug)}
                      aria-label={`Delete ${p.name}`}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && products.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
    </div>
  );
}
