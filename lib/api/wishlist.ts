import { apiFetch } from "@/lib/api/client";

export async function getWishlist(): Promise<string[]> {
  const data = await apiFetch<{ productSlugs: string[] }>("/api/wishlist");
  return data.productSlugs;
}

export async function addToWishlist(slug: string): Promise<string[]> {
  const data = await apiFetch<{ productSlugs: string[] }>("/api/wishlist", {
    method: "POST",
    body: JSON.stringify({ slug }),
  });
  return data.productSlugs;
}

export async function removeFromWishlist(slug: string): Promise<string[]> {
  const data = await apiFetch<{ productSlugs: string[] }>(`/api/wishlist?slug=${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
  return data.productSlugs;
}
