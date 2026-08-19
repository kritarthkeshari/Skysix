"use client";

import { useEffect, useState } from "react";
import { Check, X, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { useConfirm } from "@/components/admin/ConfirmProvider";
import Pagination from "@/components/admin/Pagination";

interface AdminReview {
  id: string;
  productSlug: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  date: string;
}

const FILTERS = ["pending", "approved", "rejected", ""];
const PAGE_SIZE = 20;

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [filter, setFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const confirm = useConfirm();

  async function load() {
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
    if (filter) params.set("status", filter);
    const data = await apiFetch<{ reviews: AdminReview[]; total: number }>(`/api/admin/reviews?${params.toString()}`);
    setReviews(data.reviews);
    setTotal(data.total);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- resetting page on filter change */
    setPage(1);
  }, [filter]);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by filter/page */
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, page]);

  async function moderate(id: string, status: "approved" | "rejected") {
    await apiFetch(`/api/admin/reviews/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    load();
  }

  async function remove(id: string) {
    if (
      !(await confirm({ title: "Delete review", message: "Delete this review? This can't be undone.", danger: true }))
    )
      return;
    await apiFetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Reviews</h1>

      <div className="flex gap-2 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`text-sm font-medium px-4 py-2 rounded-full transition-colors ${filter === f ? "bg-[#1b5cb8] text-white" : "bg-white text-gray-500 hover:bg-gray-100"}`}
          >
            {f ? f.charAt(0).toUpperCase() + f.slice(1) : "All"}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {reviews.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl shadow-sm p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-800">
                  {r.title}{" "}
                  <span className="text-xs text-gray-400 font-normal">
                    by {r.author} · {r.rating}★
                  </span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Product: {r.productSlug}</p>
                <p className="text-sm text-gray-600 mt-2">{r.body}</p>
              </div>
              {r.status === "pending" && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => moderate(r.id, "approved")}
                    aria-label="Approve"
                    className="p-2 rounded-full bg-green-50 text-[#10b981] hover:bg-green-100"
                  >
                    <Check size={16} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moderate(r.id, "rejected")}
                    aria-label="Reject"
                    className="p-2 rounded-full bg-red-50 text-red-500 hover:bg-red-100"
                  >
                    <X size={16} strokeWidth={2} />
                  </button>
                </div>
              )}
              {r.status !== "pending" && (
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${r.status === "approved" ? "text-[#10b981] bg-green-50" : "text-red-500 bg-red-50"}`}
                  >
                    {r.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(r.id)}
                    aria-label="Delete review"
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {reviews.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No reviews found.</p>}
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
    </div>
  );
}
