"use client";

import { formatPrice } from "@/lib/format";

const SEQUENTIAL_BLUE = "#2a78d6";

export default function TopProductsChart({ data }: { data: { name: string; revenue: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.revenue));

  if (data.length === 0) {
    return <p className="text-sm text-gray-400">No sales yet.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {data.map((d) => {
        const pct = (d.revenue / max) * 100;
        return (
          <div key={d.name} className="flex items-center gap-3">
            <span className="w-32 shrink-0 text-xs text-gray-600 truncate" title={d.name}>
              {d.name}
            </span>
            <div className="flex-1 h-3 bg-gray-50 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2a78d6]"
                style={{ width: `${pct}%`, backgroundColor: SEQUENTIAL_BLUE }}
                role="img"
                aria-label={`${d.name}: ${formatPrice(d.revenue)}`}
              />
            </div>
            <span className="w-20 text-right text-sm font-medium text-gray-800">{formatPrice(d.revenue)}</span>
          </div>
        );
      })}
    </div>
  );
}
