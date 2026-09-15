"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

/**
 * Drop-in replacement for a plain <img> of uploaded/admin content (local-disk storage
 * doesn't survive a serverless redeploy — see app/api/upload/route.ts). A missing file
 * previously rendered as a blank box; this swaps in a visible fallback icon instead.
 * `className` should carry the sizing classes (w-/h-), applied to both states.
 */
export default function FallbackImage({
  src,
  alt,
  className = "",
  iconSize = 18,
  iconClassName = "text-gray-300",
}: {
  src?: string;
  alt: string;
  className?: string;
  iconSize?: number;
  iconClassName?: string;
}) {
  const [broken, setBroken] = useState(false);

  if (!src || broken) {
    return (
      <div className={`${className} flex items-center justify-center ${iconClassName}`}>
        <ImageOff size={iconSize} strokeWidth={1.5} />
      </div>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded/admin-controlled path, not a static import
  return <img src={src} alt={alt} className={className} onError={() => setBroken(true)} />;
}
