export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
}

export interface RatingDistribution {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

export interface ReviewsSummary {
  average: number;
  total: number;
  distribution: RatingDistribution;
}

/**
 * Contract a real backend needs to satisfy. No review API exists yet — see
 * MISSING_API_REQUIREMENTS below for exactly what endpoints this maps to.
 */
export interface ReviewsService {
  getReviews(productId: string, page: number, pageSize: number): Promise<{ reviews: Review[]; hasMore: boolean }>;
  getSummary(productId: string): Promise<ReviewsSummary>;
  markHelpful(reviewId: string): Promise<{ helpfulCount: number }>;
}

/**
 * MISSING BACKEND API REQUIREMENTS
 *
 * This file is a temporary, frontend-only stand-in. To go live, replace
 * MOCK_REVIEWS_BY_PRODUCT and the functions below with calls to real endpoints:
 *
 * - GET  /api/products/:productId/reviews?page=&pageSize=
 *     -> { reviews: Review[], hasMore: boolean }
 * - GET  /api/products/:productId/reviews/summary
 *     -> { average: number, total: number, distribution: RatingDistribution }
 * - POST /api/reviews/:reviewId/helpful
 *     -> { helpfulCount: number }
 * - POST /api/products/:productId/reviews  (submit a new review — not built yet,
 *     no UI for it either; this file only covers reading existing reviews)
 *
 * The mock's "helpful" counter is per-browser (localStorage), not shared across
 * users — a real API is required for that to mean anything beyond a demo.
 */
const MOCK_REVIEWS_BY_PRODUCT: Record<string, Review[]> = {
  "skyxis-pulse": [
    {
      id: "r-pulse-1",
      productId: "skyxis-pulse",
      author: "Priya S.",
      rating: 5,
      title: "ANC actually adapts",
      body: "Wore these on a train and then in a quiet office the same day — the noise cancelling genuinely felt different in each place instead of one fixed level. Battery easily lasts my whole work week.",
      date: "2026-07-02",
      verifiedPurchase: true,
      helpfulCount: 24,
    },
    {
      id: "r-pulse-2",
      productId: "skyxis-pulse",
      author: "Marcus T.",
      rating: 5,
      title: "Dual pairing is the killer feature",
      body: "Switching between my laptop and phone without touching Bluetooth settings is the single best thing about these. Sound is warm, not harsh on the ears after long sessions.",
      date: "2026-06-18",
      verifiedPurchase: true,
      helpfulCount: 17,
    },
    {
      id: "r-pulse-3",
      productId: "skyxis-pulse",
      author: "Aisha R.",
      rating: 4,
      title: "Great sound, a bit tight at first",
      body: "Clamping force loosened up after about a week of wear. Once it did, very comfortable for multi-hour use. Would've given 5 stars if it fit right out of the box.",
      date: "2026-05-29",
      verifiedPurchase: true,
      helpfulCount: 9,
    },
    {
      id: "r-pulse-4",
      productId: "skyxis-pulse",
      author: "D. Okafor",
      rating: 5,
      title: "Worth the upgrade",
      body: "Came from a much cheaper pair and the difference in ANC and call clarity is obvious. My coworkers stopped asking me to repeat myself on calls.",
      date: "2026-05-11",
      verifiedPurchase: false,
      helpfulCount: 5,
    },
  ],
  "skyxis-buds": [
    {
      id: "r-buds-1",
      productId: "skyxis-buds",
      author: "Jordan K.",
      rating: 5,
      title: "Disappear in your ear, in a good way",
      body: "Forgot I was wearing them on a run. Stayed put, no seal discomfort. Case battery genuinely gets close to the advertised 30 hours.",
      date: "2026-06-30",
      verifiedPurchase: true,
      helpfulCount: 31,
    },
    {
      id: "r-buds-2",
      productId: "skyxis-buds",
      author: "Lena M.",
      rating: 4,
      title: "Good daily pair",
      body: "Solid sound for the price. ANC isn't as strong as over-ear headphones obviously, but blocks enough for an open office.",
      date: "2026-06-02",
      verifiedPurchase: true,
      helpfulCount: 12,
    },
    {
      id: "r-buds-3",
      productId: "skyxis-buds",
      author: "R. Fischer",
      rating: 5,
      title: "IPX4 held up through a rainy run",
      body: "Got caught in a downpour halfway through a run and they kept working fine afterward. Didn't expect that from earbuds this size.",
      date: "2026-04-20",
      verifiedPurchase: true,
      helpfulCount: 8,
    },
  ],
};

function computeSummary(reviews: Review[]): ReviewsSummary {
  const distribution: RatingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const review of reviews) {
    const bucket = Math.min(5, Math.max(1, Math.round(review.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[bucket] += 1;
  }
  const total = reviews.length;
  const average = total === 0 ? 0 : reviews.reduce((sum, r) => sum + r.rating, 0) / total;
  return { average: Math.round(average * 10) / 10, total, distribution };
}

const HELPFUL_STORAGE_KEY = "skyxis-helpful-reviews";

function getHelpfulOverrides(): Record<string, number> {
  try {
    const raw = localStorage.getItem(HELPFUL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const mockReviewsService: ReviewsService = {
  async getReviews(productId, page, pageSize) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const all = MOCK_REVIEWS_BY_PRODUCT[productId] ?? [];
    const overrides = getHelpfulOverrides();
    const withOverrides = all.map((r) => ({ ...r, helpfulCount: overrides[r.id] ?? r.helpfulCount }));
    const start = page * pageSize;
    const reviews = withOverrides.slice(start, start + pageSize);
    return { reviews, hasMore: start + pageSize < withOverrides.length };
  },

  async getSummary(productId) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return computeSummary(MOCK_REVIEWS_BY_PRODUCT[productId] ?? []);
  },

  async markHelpful(reviewId) {
    const overrides = getHelpfulOverrides();
    const allReviews = Object.values(MOCK_REVIEWS_BY_PRODUCT).flat();
    const base = allReviews.find((r) => r.id === reviewId)?.helpfulCount ?? 0;
    const nextCount = (overrides[reviewId] ?? base) + 1;
    overrides[reviewId] = nextCount;
    try {
      localStorage.setItem(HELPFUL_STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // storage unavailable: helpful count still updates for this session
    }
    return { helpfulCount: nextCount };
  },
};
