import { Product } from "@/lib/server/models/Product";
import { StockHistory } from "@/lib/server/models/StockHistory";

export type StockChangeReason = "order" | "cancellation" | "manual_adjustment" | "initial";

/** Single place that ever mutates Product.stock — every change gets a StockHistory row. */
export async function adjustStock(productSlug: string, change: number, reason: StockChangeReason, note?: string) {
  const product = await Product.findOneAndUpdate({ slug: productSlug }, { $inc: { stock: change } }, { new: true });
  if (!product) return null;
  await StockHistory.create({ productSlug, change, resultingStock: product.stock, reason, note });
  return product;
}
