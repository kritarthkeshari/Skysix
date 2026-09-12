"use client";

import { formatPrice } from "@/lib/format";

const SEQUENTIAL_BLUE = "#2a78d6";

export default function TopProductsChart({ data }: { data: { name: string; revenue: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.revenue));

  if (data.length === 0) {
    return <p className="text-sm text-gray-400">No sales yet.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {data.map((d, i) => (
        <div key={d.name} className="flex items-center gap-3">
          <span className="w-4 shrink-0 text-xs font-semibold text-gray-300">{i + 1}</span>
          <span className="w-28 shrink-0 text-xs font-medium text-gray-600 truncate" title={d.name}>
            {d.name}
          </span>
          <div className="flex-1 h-2.5 bg-gray-50 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${(d.revenue / max) * 100}%`, backgroundColor: SEQUENTIAL_BLUE }}
              role="img"
              aria-label={`${d.name}: ${formatPrice(d.revenue)}`}
            />
          </div>
          <span className="w-20 shrink-0 text-right text-sm font-semibold text-gray-800">{formatPrice(d.revenue)}</span>
        </div>
      ))}
    </div>
  );
}
