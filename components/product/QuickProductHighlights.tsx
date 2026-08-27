export default function QuickProductHighlights({
  desktopImage,
  mobileImage,
}: {
  desktopImage?: string;
  mobileImage?: string;
}) {
  const desktop = desktopImage || mobileImage;
  const mobile = mobileImage || desktopImage;
  if (!desktop) return null;

  return (
    <section className="quick-product-highlights-container p-4 bg-[#f7f9fa]">
      {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded banner, dimensions unknown ahead of time */}
      <img src={desktop} alt="Product Highlights" className="hidden md:block w-full h-auto rounded-[10px]" />
      {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded banner, dimensions unknown ahead of time */}
      <img src={mobile} alt="Product Highlights" className="block md:hidden w-full h-auto rounded-[10px]" />
    </section>
  );
}
