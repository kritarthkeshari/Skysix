export default function QuickProductHighlights({ images }: { images?: string[] }) {
  if (!images?.length) return null;

  return (
    <section className="quick-product-highlights-container p-4 bg-[#f7f9fa] flex flex-col gap-4">
      {images.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded banner, dimensions unknown ahead of time
        <img key={i} src={src} alt="Product Highlight" className="w-full h-auto rounded-[10px]" />
      ))}
    </section>
  );
}
