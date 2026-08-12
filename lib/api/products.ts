import { apiFetch } from "@/lib/api/client";
import { Product } from "@/types/product";

export async function searchProducts(query: string, pageSize = 6): Promise<Product[]> {
  const data = await apiFetch<{ products: Product[] }>(
    `/api/products?search=${encodeURIComponent(query)}&pageSize=${pageSize}`
  );
  return data.products;
}

export async function getPopularProducts(pageSize = 5): Promise<Product[]> {
  const data = await apiFetch<{ products: Product[] }>(`/api/products?sort=popularity&pageSize=${pageSize}`);
  return data.products;
}
