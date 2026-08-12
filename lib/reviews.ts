import { apiFetch } from "@/lib/api/client";

export interface Review {
  id: string;
  productSlug: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  images: string[];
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

export interface NewReviewInput {
  rating: number;
  title: string;
  body: string;
  images?: string[];
}

export const reviewsService = {
  async getReviews(productSlug: string, page: number, pageSize: number) {
    const data = await apiFetch<{ reviews: Review[]; hasMore: boolean; summary: ReviewsSummary }>(
      `/api/products/${encodeURIComponent(productSlug)}/reviews?page=${page + 1}&pageSize=${pageSize}`
    );
    return { reviews: data.reviews, hasMore: data.hasMore };
  },

  async getSummary(productSlug: string): Promise<ReviewsSummary> {
    const data = await apiFetch<{ summary: ReviewsSummary }>(
      `/api/products/${encodeURIComponent(productSlug)}/reviews?page=1&pageSize=1`
    );
    return data.summary;
  },

  async markHelpful(reviewId: string): Promise<{ helpfulCount: number }> {
    return apiFetch(`/api/reviews/${reviewId}/helpful`, { method: "POST" });
  },

  async submitReview(productSlug: string, input: NewReviewInput): Promise<Review> {
    const data = await apiFetch<{ review: Review }>(`/api/products/${encodeURIComponent(productSlug)}/reviews`, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return data.review;
  },
};
