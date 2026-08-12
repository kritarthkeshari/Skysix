import { notFound } from "next/navigation";
import SpecsViewer from "@/components/specs/SpecsViewer";
import { getProductBySlug } from "@/lib/server/products";

// The two products with a real 3D model asset (headphone.glb / base.glb).
const MODEL_PRODUCT_SLUGS = ["skyxis-pulse", "skyxis-buds"];

// Rendered on-demand rather than pre-generated: pulls live stock/specs, not a build-time snapshot.
export const dynamic = "force-dynamic";

export default async function SpecsPage() {
  const products = (await Promise.all(MODEL_PRODUCT_SLUGS.map((slug) => getProductBySlug(slug)))).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );

  if (products.length === 0) notFound();

  return <SpecsViewer products={products} />;
}
