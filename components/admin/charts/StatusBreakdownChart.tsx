"use client";

const STATUS_COLORS: Record<string, string> = {
  good: "#0ca30c",
  warning: "#fab219",
  critical: "#d03b3b",
};

export default function StatusBreakdownChart({ data }: { data: { key: string; label: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="flex flex-col gap-3">
      {data.map((d) => {
        const pct = (d.count / max) * 100;
        const color = STATUS_COLORS[d.key] ?? "#2a78d6";
        return (
          <div key={d.key} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-xs text-gray-500 flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              {d.label}
            </span>
            <div className="flex-1 h-3 bg-gray-50 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, backgroundColor: color }}
                role="img"
                aria-label={`${d.label}: ${d.count} orders`}
              />
            </div>
            <span className="w-8 text-right text-sm font-medium text-gray-800">{d.count}</span>
          </div>
        );
      })}
    </div>
  );
}
