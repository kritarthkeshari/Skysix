export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: { color: string; alt: string };
  quantity: number;
  /** selected variant option per group name, e.g. { Color: "Midnight Black" } */
  selectedVariants: Record<string, string>;
}
