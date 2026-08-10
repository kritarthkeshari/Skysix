import { ProductImage } from "@/types/product";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: ProductImage;
  quantity: number;
  /** selected variant option per group name, e.g. { Color: "Midnight Black" } */
  selectedVariants: Record<string, string>;
}
