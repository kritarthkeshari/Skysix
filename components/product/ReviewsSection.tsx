"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, ShieldCheck, ThumbsUp, Star, ImagePlus, Loader2, X } from "lucide-react";
import RatingStars from "@/components/shared/RatingStars";
import EmptyState from "@/components/shared/EmptyState";
import { reviewsService, Review, ReviewsSummary } from "@/lib/reviews";
import { useAuth } from "@/components/auth/AuthProvider";
import { ApiRequestError, uploadImage } from "@/lib/api/client";

const PAGE_SIZE = 3;

function WriteReviewForm({ productId, onSubmitted }: { productId: string; onSubmitted: (review: Review) => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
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

  if (!user) {
    return (
      <p className="text-sm text-gray-400 mb-6">
        <a href="/login" className="text-[#1b5cb8] font-medium hover:underline">
          Log in
        </a>{" "}
        to write a review for products you&apos;ve purchased.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mb-6 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium text-sm px-5 py-2.5 rounded-full transition-colors"
      >
        Write a Review
      </button>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const review = await reviewsService.submitReview(productId, { rating, title, body, images });
      onSubmitted(review);
      setOpen(false);
      setTitle("");
      setBody("");
      setRating(5);
      setImages([]);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-2xl p-5 mb-6 flex flex-col gap-3">
      <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            onClick={() => setRating(star)}
            className="p-0.5 focus-visible:outline-2 focus-visible:outline-[#3b82f6] rounded"
          >
            <Star
              size={20}
              className={star <= rating ? "text-[#f59e0b]" : "text-gray-300"}
              fill={star <= rating ? "currentColor" : "none"}
              strokeWidth={1.75}
            />
          </button>
        ))}
      </div>
      <input
        type="text"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Review title"
        className="bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
      />
      <textarea
        required
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Share your experience with this product"
        rows={3}
        className="bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30 resize-none"
      />

      <div>
        <div className="flex gap-2 flex-wrap items-center">
          {images.map((src, i) => (
            <div key={i} className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element -- uploaded local path, not a static import */}
              <img src={src} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                aria-label="Remove image"
                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 text-white flex items-center justify-center"
              >
                <X size={10} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-gray-100 border border-gray-100 rounded-lg px-3 py-2 text-xs font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
            {uploading ? "Uploading…" : "Add Photo"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleAddPhoto(file);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {error && (
        <p className="text-red-500 text-xs" role="alert">
          {error}
        </p>
      )}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-6 py-2.5 rounded-full transition-colors"
        >
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-gray-500 hover:text-gray-700">
          Cancel
        </button>
      </div>
    </form>
  );
}

function ReviewsSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse" aria-hidden="true">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-100" />
            <div className="flex-1">
              <div className="h-3 bg-gray-100 rounded-full w-32 mb-2" />
              <div className="h-2.5 bg-gray-100 rounded-full w-20" />
            </div>
          </div>
          <div className="h-3 bg-gray-100 rounded-full w-3/4" />
          <div className="h-3 bg-gray-100 rounded-full w-full" />
        </div>
      ))}
    </div>
  );
}

function DistributionBars({ summary }: { summary: ReviewsSummary }) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {([5, 4, 3, 2, 1] as const).map((star) => {
        const count = summary.distribution[star];
        const percent = summary.total === 0 ? 0 : Math.round((count / summary.total) * 100);
        return (
          <div key={star} className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-3 text-right">{star}</span>
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#f59e0b] rounded-full" style={{ width: `${percent}%` }} />
            </div>
            <span className="w-8 text-right">{percent}%</span>
          </div>
        );
      })}
    </div>
  );
}

function ReviewCard({ review, onMarkHelpful }: { review: Review; onMarkHelpful: (id: string) => void }) {
  const { user } = useAuth();
  const [marked, setMarked] = useState(false);

  return (
    <div className="py-6 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-blue-50 text-[#1b5cb8] flex items-center justify-center font-medium shrink-0">
          {review.author.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-800">{review.author}</span>
            {review.verifiedPurchase && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#10b981] bg-green-50 px-2 py-0.5 rounded-full">
                <ShieldCheck size={11} strokeWidth={2} />
                Verified Purchase
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400">
            {new Date(review.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </span>
        </div>
      </div>

      <RatingStars rating={review.rating} showCount={false} size={14} />
      <h4 className="text-gray-800 font-medium mt-2 mb-1">{review.title}</h4>
      <p className="text-gray-500 text-sm font-light leading-relaxed">{review.body}</p>

      {review.images.length > 0 && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {review.images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- arbitrary customer-submitted URL
            <img key={i} src={src} alt="" className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={marked}
        title={user ? undefined : "Log in to mark a review as helpful"}
        onClick={() => {
          if (!user) {
            window.location.href = "/login";
            return;
          }
          setMarked(true);
          onMarkHelpful(review.id);
        }}
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-[#1b5cb8] disabled:text-[#1b5cb8] disabled:cursor-default transition-colors rounded focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
      >
        <ThumbsUp size={14} strokeWidth={1.75} />
        Helpful{review.helpfulCount > 0 ? ` (${review.helpfulCount})` : ""}
      </button>
    </div>
  );
}

export default function ReviewsSection({
  productId,
  catalogRating,
  catalogReviewCount,
}: {
  productId: string;
  catalogRating: number;
  catalogReviewCount: number;
}) {
  const [summary, setSummary] = useState<ReviewsSummary | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    // Data-fetching effect keyed by productId: reset then fetch, per React's
    // own documented pattern for syncing with an external data source.
    /* eslint-disable react-hooks/set-state-in-effect */
    let cancelled = false;
    setLoading(true);
    setReviews([]);
    setPage(0);
    /* eslint-enable react-hooks/set-state-in-effect */

    Promise.all([reviewsService.getSummary(productId), reviewsService.getReviews(productId, 0, PAGE_SIZE)]).then(
      ([summaryResult, reviewsResult]) => {
        if (cancelled) return;
        setSummary(summaryResult);
        setReviews(reviewsResult.reviews);
        setHasMore(reviewsResult.hasMore);
        setLoading(false);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [productId]);

  function loadMore() {
    setLoadingMore(true);
    const nextPage = page + 1;
    reviewsService.getReviews(productId, nextPage, PAGE_SIZE).then((result) => {
      setReviews((prev) => [...prev, ...result.reviews]);
      setHasMore(result.hasMore);
      setPage(nextPage);
      setLoadingMore(false);
    });
  }

  function handleMarkHelpful(reviewId: string) {
    reviewsService.markHelpful(reviewId).then(({ helpfulCount }) => {
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount } : r)));
    });
  }

  return (
    <div id="reviews" className="scroll-mt-32">
      <h2 className="flex items-center gap-2 text-lg font-medium text-gray-800 mb-6">
        <MessageSquare size={20} className="text-[#3b82f6]" strokeWidth={1.75} aria-hidden="true" />
        Customer Reviews
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 bg-gray-50 rounded-2xl p-6 mb-8">
        <div className="flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-bold text-gray-800">{catalogRating.toFixed(1)}</span>
          <RatingStars rating={catalogRating} showCount={false} size={18} />
          <span className="text-gray-400 text-xs mt-1">Based on {catalogReviewCount} ratings</span>
        </div>
        <div className="flex items-center">
          {loading ? (
            <div className="w-full h-20 bg-gray-100 rounded-xl animate-pulse" aria-hidden="true" />
          ) : summary && summary.total > 0 ? (
            <DistributionBars summary={summary} />
          ) : (
            <p className="text-gray-400 text-sm text-center w-full">No written reviews yet for this product.</p>
          )}
        </div>
      </div>

      {submittedNotice && (
        <div role="status" className="bg-green-50 text-[#10b981] text-sm rounded-2xl px-5 py-3 mb-6">
          Thanks! Your review has been submitted and will appear once approved.
        </div>
      )}
      <WriteReviewForm productId={productId} onSubmitted={() => setSubmittedNotice(true)} />

      {loading ? (
        <ReviewsSkeleton />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Be the first to share your experience with this product."
        />
      ) : (
        <>
          <div className="flex flex-col">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} onMarkHelpful={handleMarkHelpful} />
            ))}
          </div>
          {hasMore && (
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="mt-4 w-full text-center bg-gray-50 hover:bg-gray-100 disabled:opacity-60 text-gray-700 font-medium py-3 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
            >
              {loadingMore ? "Loading..." : "Load More Reviews"}
            </button>
          )}
        </>
      )}
    </div>
  );
}
