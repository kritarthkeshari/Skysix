"use client";

import { formatPrice } from "@/lib/format";

const SEQUENTIAL_BLUE = "#2a78d6";
const SEQUENTIAL_BLUE_FAINT = "#cde2fb";

export default function SalesTrendChart({
  data,
  periodLabel = "days",
  dateFormat = { month: "short", day: "numeric" },
  valueKind = "currency",
  totalLabel = "total",
  ariaLabel = "Daily sales trend",
}: {
  data: { date: string; total: number }[];
  /** e.g. "days" / "months" / "years" — shown as "Last N {periodLabel}" */
  periodLabel?: string;
  dateFormat?: Intl.DateTimeFormatOptions;
  /** Server Components can't pass functions as props, so pick a formatter by name instead. */
  valueKind?: "currency" | "count";
  totalLabel?: string;
  ariaLabel?: string;
}) {
  const formatValue = valueKind === "count" ? (n: number) => String(n) : formatPrice;
  const width = 640;
  const height = 200;
  const padding = { top: 16, right: 12, bottom: 24, left: 12 };
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const max = Math.max(1, ...data.map((d) => d.total));
  const stepX = data.length > 1 ? innerW / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: padding.left + i * stepX,
    y: padding.top + innerH - (d.total / max) * innerH,
    ...d,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1]?.x ?? 0},${padding.top + innerH} L${points[0]?.x ?? 0},${padding.top + innerH} Z`;

  const total = data.reduce((sum, d) => sum + d.total, 0);
  const fmtDate = (date: string) => new Date(date).toLocaleDateString("en-IN", dateFormat);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xs text-gray-400">
          Last {data.length} {periodLabel}
        </span>
        <span className="text-sm font-medium text-gray-800">
          {formatValue(total)} {totalLabel}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label={ariaLabel}>
        <title>{ariaLabel}</title>
        {areaPath !== "" && <path d={areaPath} fill={SEQUENTIAL_BLUE_FAINT} opacity={0.5} />}
        {linePath !== "" && (
          <path d={linePath} fill="none" stroke={SEQUENTIAL_BLUE} strokeWidth={2} strokeLinecap="round" />
        )}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.total > 0 ? 3 : 0} fill={SEQUENTIAL_BLUE}>
            <title>
              {fmtDate(p.date)}: {formatValue(p.total)}
            </title>
          </circle>
        ))}
        <line
          x1={padding.left}
          y1={padding.top + innerH}
          x2={padding.left + innerW}
          y2={padding.top + innerH}
          stroke="#f0efec"
          strokeWidth={1}
        />
      </svg>
      <div className="flex justify-between text-[10px] text-gray-400 mt-1">
        <span>{data[0] && fmtDate(data[0].date)}</span>
        <span>{data[data.length - 1] && fmtDate(data[data.length - 1].date)}</span>
      </div>
    </div>
  );
}
