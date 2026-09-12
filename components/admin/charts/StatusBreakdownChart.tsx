"use client";

const STATUS_COLORS: Record<string, string> = {
  good: "#0ca30c",
  warning: "#fab219",
  critical: "#d03b3b",
};

export default function StatusBreakdownChart({ data }: { data: { key: string; label: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="flex flex-col gap-4">
      {data.map((d) => {
        const pct = (d.count / max) * 100;
        const share = total > 0 ? Math.round((d.count / total) * 100) : 0;
        const color = STATUS_COLORS[d.key] ?? "#2a78d6";
        return (
          <div key={d.key} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-xs font-medium text-gray-500 flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              {d.label}
            </span>
            <div className="flex-1 h-2.5 bg-gray-50 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: color }}
                role="img"
                aria-label={`${d.label}: ${d.count} orders, ${share}% of total`}
              />
            </div>
            <span className="w-20 shrink-0 text-right text-sm font-semibold text-gray-800">
              {d.count}
              <span className="ml-1 font-normal text-xs text-gray-400">{share}%</span>
            </span>
          </div>
        );
      })}
      {data.length === 0 && <p className="text-sm text-gray-400">No orders yet.</p>}
    </div>
  );
}
