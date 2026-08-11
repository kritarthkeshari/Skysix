import { Star } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: number;
  showCount?: boolean;
}

export default function RatingStars({ rating, reviewCount, size = 14, showCount = true }: RatingStarsProps) {
  const rounded = Math.round(rating * 2) / 2;

  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={`Rated ${rating} out of 5 stars`}>
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = rounded >= i + 1;
          const half = !filled && rounded >= i + 0.5;
          return (
            <span key={i} className="relative inline-flex" style={{ width: size, height: size }} aria-hidden="true">
              <Star size={size} className="absolute text-gray-200" fill="currentColor" strokeWidth={0} />
              {(filled || half) && (
                <span className="absolute inset-0 overflow-hidden" style={{ width: half ? "50%" : "100%" }}>
                  <Star size={size} className="text-[#f59e0b]" fill="currentColor" strokeWidth={0} />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {showCount && reviewCount !== undefined && (
        <span className="text-gray-400 text-xs">({reviewCount})</span>
      )}
    </div>
  );
}
