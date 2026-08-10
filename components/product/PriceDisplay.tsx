import { formatPrice, discountPercent } from "@/lib/format";

interface PriceDisplayProps {
  price: number;
  originalPrice?: number;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<NonNullable<PriceDisplayProps["size"]>, string> = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-3xl md:text-4xl",
};

export default function PriceDisplay({ price, originalPrice, size = "md" }: PriceDisplayProps) {
  const percentOff = discountPercent(price, originalPrice);

  return (
    <div className="flex items-baseline gap-2 flex-wrap">
      <span className={`text-gray-800 font-bold ${SIZE_CLASSES[size]}`}>{formatPrice(price)}</span>
      {percentOff !== null && (
        <>
          <span className="text-gray-400 line-through text-sm">{formatPrice(originalPrice!)}</span>
          <span className="text-[#10b981] text-xs font-bold tracking-wide">-{percentOff}%</span>
        </>
      )}
    </div>
  );
}
