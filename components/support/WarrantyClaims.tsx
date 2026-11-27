"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, ImagePlus, Loader2, X } from "lucide-react";
import { Order } from "@/lib/orders";
import { ApiRequestError, uploadImage } from "@/lib/api/client";
import {
  WarrantyClaim,
  CLAIM_STATUS_LABELS,
  CLAIM_STATUS_COLORS,
  RESOLUTION_LABELS,
  getMyWarrantyClaims,
  getWarrantyExpiry,
  isClaimOpen,
  submitWarrantyClaim,
  postClaimMessage,
} from "@/lib/warranty";
import { formatPrice } from "@/lib/format";
import FallbackImage from "@/components/shared/FallbackImage";

function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Per-item warranty status + "Claim Warranty" form, shown on a delivered order in the order tracker. */
export default function OrderWarrantySection({ order }: { order: Order }) {
  const [claims, setClaims] = useState<WarrantyClaim[]>([]);
  const [openItem, setOpenItem] = useState<number | null>(null);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    getMyWarrantyClaims()
      .then((all) => setClaims(all.filter((c) => c.orderNumber === order.orderNumber)))
      .catch(() => setClaims([]));
  }, [order.orderNumber]);

  return (
    <div className="mt-6 border-t border-gray-100 pt-5">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Warranty</p>
      <div className="flex flex-col gap-3">
        {order.items.map((item, index) => {
          const expiry = getWarrantyExpiry(order, item.warrantyMonths);
          const active = expiry !== null && expiry.getTime() >= now;
          const openClaim = claims.find((c) => c.itemIndex === index && isClaimOpen(c));
          const variantText = Object.values(item.selectedVariants ?? {}).join(" · ");

          return (
            <div key={index} className="bg-white rounded-xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-800">{item.name}</p>
                  {variantText && <p className="text-xs text-gray-400">{variantText}</p>}
                  <p className="text-xs mt-1 text-gray-500">
                    {expiry === null
                      ? "No warranty on this item"
                      : active
                        ? `Covered until ${formatDate(expiry)}`
                        : `Warranty expired ${formatDate(expiry)}`}
                  </p>
                </div>
                {openClaim ? (
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${CLAIM_STATUS_COLORS[openClaim.status]}`}
                  >
                    {openClaim.claimNumber} · {CLAIM_STATUS_LABELS[openClaim.status]}
                  </span>
                ) : (
                  active &&
                  openItem !== index && (
                    <button
                      type="button"
                      onClick={() => setOpenItem(index)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6] shrink-0"
                    >
                      <ShieldCheck size={15} strokeWidth={1.75} />
                      Claim Warranty
                    </button>
                  )
                )}
              </div>

              {openItem === index && !openClaim && (
                <ClaimForm
                  orderNumber={order.orderNumber}
                  itemIndex={index}
                  onCancel={() => setOpenItem(null)}
                  onSubmitted={(claim) => {
                    setClaims((prev) => [claim, ...prev]);
                    setOpenItem(null);
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ClaimForm({
  orderNumber,
  itemIndex,
  onCancel,
  onSubmitted,
}: {
  orderNumber: string;
  itemIndex: number;
  onCancel: () => void;
  onSubmitted: (claim: WarrantyClaim) => void;
}) {
  const [issue, setIssue] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleAddPhoto(file: File) {
    setUploading(true);
    setError(null);
    try {
      const { url } = await uploadImage(file);
      setImages((prev) => [...prev, url]);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      onSubmitted(await submitWarrantyClaim({ orderNumber, itemIndex, issue, images }));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't submit your claim.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
      <label className="flex flex-col text-xs font-medium text-gray-500">
        What&apos;s wrong with the product?
        <textarea
          required
          minLength={10}
          maxLength={2000}
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
          placeholder="e.g. Left earbud stopped charging after 3 months of normal use"
          rows={3}
          className="mt-1.5 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
        />
      </label>

      <div className="flex gap-2 flex-wrap items-center">
        {images.map((src, i) => (
          <div key={src} className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100">
            <FallbackImage
              src={src}
              alt={`Claim photo ${i + 1}`}
              className="w-full h-full object-cover"
              iconSize={16}
            />
            <button
              type="button"
              onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
              aria-label="Remove photo"
              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 text-white flex items-center justify-center"
            >
              <X size={10} />
            </button>
          </div>
        ))}
        {images.length < 5 && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
            {uploading ? "Uploading…" : "Add Photo"}
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleAddPhoto(file);
            e.target.value = "";
          }}
        />
      </div>

      {error && (
        <p className="text-red-500 text-xs" role="alert">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting || uploading}
          className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-5 py-2 rounded-full transition-colors"
        >
          {submitting ? "Submitting..." : "Submit Claim"}
        </button>
        <button type="button" onClick={onCancel} className="text-sm text-gray-500">
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Full claim view: product, issue, photos, resolution and status timeline. Used in account + admin. */
export function ClaimCard({
  claim,
  reply,
  children,
}: {
  claim: WarrantyClaim;
  /** When set, renders the two-way conversation thread + a reply box for the given side. */
  reply?: { mode: "customer" | "admin"; onUpdated: (claim: WarrantyClaim) => void };
  children?: React.ReactNode;
}) {
  const variantText = Object.values(claim.selectedVariants ?? {}).join(" · ");
  return (
    <div className="rounded-2xl border-2 border-gray-100 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 shrink-0">
            <FallbackImage
              src={claim.productImage}
              alt={claim.productName}
              className="w-full h-full object-cover"
              iconSize={16}
            />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">{claim.productName}</p>
            {variantText && <p className="text-xs text-gray-400">{variantText}</p>}
            <p className="text-xs text-gray-400 mt-0.5 font-mono">
              {claim.claimNumber} · Order {claim.orderNumber}
            </p>
          </div>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${CLAIM_STATUS_COLORS[claim.status]}`}>
          {CLAIM_STATUS_LABELS[claim.status]}
        </span>
      </div>

      <p className="text-sm text-gray-600 mt-3 whitespace-pre-line">{claim.issue}</p>

      {claim.images.length > 0 && (
        <div className="flex gap-2 flex-wrap mt-3">
          {claim.images.map((src, i) => (
            <a
              key={src}
              href={src}
              target="_blank"
              rel="noreferrer"
              className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100"
            >
              <FallbackImage
                src={src}
                alt={`Claim photo ${i + 1}`}
                className="w-full h-full object-cover"
                iconSize={16}
              />
            </a>
          ))}
        </div>
      )}

      {(claim.resolution || claim.refundAmount !== undefined) && (
        <p className="text-xs text-gray-500 mt-3">
          Resolution:{" "}
          <span className="font-medium text-gray-700">{claim.resolution && RESOLUTION_LABELS[claim.resolution]}</span>
          {claim.refundAmount !== undefined && ` · ${formatPrice(claim.refundAmount)} refunded`}
        </p>
      )}

      <ol className="mt-4 flex flex-col gap-2 border-l-2 border-gray-100 pl-4">
        {claim.history.map((h, i) => (
          <li key={i} className="text-xs">
            <span className="font-medium text-gray-700">{CLAIM_STATUS_LABELS[h.status]}</span>
            <span className="text-gray-400"> · {formatDate(h.at)}</span>
            {h.note && <p className="text-gray-500 mt-0.5">{h.note}</p>}
          </li>
        ))}
      </ol>

      <p className="text-xs text-gray-400 mt-3">Warranty valid until {formatDate(claim.warrantyExpiresAt)}</p>

      {reply && <ClaimConversation claim={claim} mode={reply.mode} onUpdated={reply.onUpdated} />}

      {children}
    </div>
  );
}

/** Two-way message thread on a claim. `mode` is the current viewer's side; their own messages
 * align right. Posting goes to the customer or admin endpoint depending on mode. */
function ClaimConversation({
  claim,
  mode,
  onUpdated,
}: {
  claim: WarrantyClaim;
  mode: "customer" | "admin";
  onUpdated: (claim: WarrantyClaim) => void;
}) {
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const open = isClaimOpen(claim);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError(null);
    try {
      const updated = await postClaimMessage(claim.id, body.trim(), mode);
      setBody("");
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't send your message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <p className="text-xs font-medium text-gray-500 mb-2">Conversation</p>
      {claim.messages.length === 0 ? (
        <p className="text-xs text-gray-400">No messages yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {claim.messages.map((m, i) => {
            const mine = m.sender === mode;
            return (
              <div
                key={i}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${mine ? "self-end bg-[#1b5cb8] text-white" : "self-start bg-gray-100 text-gray-800"}`}
              >
                <p className="whitespace-pre-line">{m.body}</p>
                <p className={`text-[10px] mt-1 ${mine ? "text-white/70" : "text-gray-400"}`}>
                  {m.sender === "admin" ? "Support" : "Customer"} · {formatDate(m.at)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {open ? (
        <form onSubmit={handleSend} className="mt-3 flex items-end gap-2">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
            maxLength={2000}
            placeholder={mode === "admin" ? "Reply to the customer…" : "Write a message to support…"}
            className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30 resize-none"
          />
          <button
            type="submit"
            disabled={sending || !body.trim()}
            className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors shrink-0"
          >
            {sending ? "Sending…" : "Send"}
          </button>
        </form>
      ) : (
        <p className="mt-3 text-xs text-gray-400">This claim is closed — start a new claim if you still need help.</p>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
