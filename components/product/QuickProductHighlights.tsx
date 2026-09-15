import FallbackImage from "@/components/shared/FallbackImage";

export default function QuickProductHighlights({ images }: { images?: string[] }) {
  if (!images?.length) return null;

  return (
    <section className="quick-product-highlights-container flex flex-col">
      {images.map((src, i) => (
        <FallbackImage
          key={i}
          src={src}
          alt="Product Highlight"
          className="block w-full h-auto min-h-32"
          iconSize={32}
        />
      ))}
    </section>
  );
}
