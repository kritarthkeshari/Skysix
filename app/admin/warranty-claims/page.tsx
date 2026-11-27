"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import Pagination from "@/components/admin/Pagination";
import { ClaimCard } from "@/components/support/WarrantyClaims";
import {
  WarrantyClaim,
  WarrantyClaimStatus,
  WarrantyResolution,
  CLAIM_STATUS_LABELS,
  CLAIM_TRANSITIONS,
  RESOLUTION_LABELS,
  WARRANTY_RESOLUTIONS,
} from "@/lib/warranty";

const FILTERS: (WarrantyClaimStatus | "")[] = [
  "submitted",
  "under_review",
  "approved",
  "pickup_scheduled",
  "received",
  "resolved",
  "closed",
  "rejected",
  "",
];
const PAGE_SIZE = 20;

export default function AdminWarrantyClaimsPage() {
  const [claims, setClaims] = useState<WarrantyClaim[]>([]);
  const [filter, setFilter] = useState<WarrantyClaimStatus | "">("submitted");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  async function load() {
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
    if (filter) params.set("status", filter);
    if (search.trim()) params.set("search", search.trim());
    const data = await apiFetch<{ claims: WarrantyClaim[]; total: number }>(
      `/api/admin/warranty-claims?${params.toString()}`
    );
    setClaims(data.claims);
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

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Warranty Claims</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (page === 1) load();
          else setPage(1);
        }}
        className="mb-4"
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search claim #, order # or product"
          aria-label="Search claims"
          className="w-full max-w-sm bg-white border border-gray-100 rounded-full px-4 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        />
      </form>

      <div className="flex gap-2 mb-4 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`text-sm font-medium px-4 py-2 rounded-full transition-colors ${filter === f ? "bg-[#1b5cb8] text-white" : "bg-white text-gray-500 hover:bg-gray-100"}`}
          >
            {f ? CLAIM_STATUS_LABELS[f] : "All"}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {claims.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl shadow-sm">
            <ClaimCard claim={c} reply={{ mode: "admin", onUpdated: load }}>
              <p className="text-xs text-gray-500 mt-3">
                Customer: {c.customerName} ({c.customerEmail}) ·{" "}
                <Link
                  href={`/admin/orders/${encodeURIComponent(c.orderNumber)}`}
                  className="text-[#1b5cb8] hover:underline"
                >
                  View order
                </Link>
              </p>
              {/* keyed on status so the form resets to the new next-step options after each update */}
              <ClaimActions key={c.status} claim={c} onUpdated={load} />
            </ClaimCard>
          </div>
        ))}
        {claims.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No claims found.</p>}
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
    </div>
  );
}

function ClaimActions({ claim, onUpdated }: { claim: WarrantyClaim; onUpdated: () => void }) {
  const next = CLAIM_TRANSITIONS[claim.status];
  const [status, setStatus] = useState<WarrantyClaimStatus | "">(next[0] ?? "");
  const [resolution, setResolution] = useState<WarrantyResolution>("repair");
  const [refundAmount, setRefundAmount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (next.length === 0 || !status) return null;

  const needsRefund = status === "resolved" && claim.resolution === "refund";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiFetch(`/api/admin/warranty-claims/${claim.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          resolution: status === "approved" ? resolution : undefined,
          refundAmount: needsRefund ? Number(refundAmount) : undefined,
          note: note.trim() || undefined,
        }),
      });
      setNote("");
      onUpdated();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't update this claim.");
    } finally {
      setSaving(false);
    }
  }

  const selectClass =
    "bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

  return (
    <form onSubmit={handleSubmit} className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col text-xs font-medium text-gray-500">
          Move to
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as WarrantyClaimStatus)}
            className={`mt-1 ${selectClass}`}
          >
            {next.map((s) => (
              <option key={s} value={s}>
                {CLAIM_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        {status === "approved" && (
          <label className="flex flex-col text-xs font-medium text-gray-500">
            Resolution
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as WarrantyResolution)}
              className={`mt-1 ${selectClass}`}
            >
              {WARRANTY_RESOLUTIONS.map((r) => (
                <option key={r} value={r}>
                  {RESOLUTION_LABELS[r]}
                </option>
              ))}
            </select>
          </label>
        )}
        {needsRefund && (
          <label className="flex flex-col text-xs font-medium text-gray-500">
            Refunded amount (₹)
            <input
              required
              type="number"
              min={0}
              step="0.01"
              value={refundAmount}
              onChange={(e) => setRefundAmount(e.target.value)}
              className={`mt-1 ${selectClass}`}
            />
          </label>
        )}
      </div>
      <label className="flex flex-col text-xs font-medium text-gray-500">
        Note to customer {status === "rejected" ? "(required)" : "(optional)"}
        <textarea
          required={status === "rejected"}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder={
            status === "pickup_scheduled"
              ? "e.g. Courier pickup on 28 Sep, 10am–2pm"
              : "Visible on the customer's claim"
          }
          className={`${selectClass} mt-1 resize-none`}
        />
      </label>
      {error && (
        <p className="text-red-500 text-xs" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="self-start bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-5 py-2 rounded-full transition-colors"
      >
        {saving ? "Saving..." : "Update Claim"}
      </button>
    </form>
  );
}
