"use client";

import { useId, useState } from "react";
import { formatPrice } from "@/lib/format";

const SEQUENTIAL_BLUE = "#2a78d6";
const SEQUENTIAL_BLUE_FAINT = "#cde2fb";
const GRIDLINE_COUNT = 3;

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
  const gradientId = useId();
  const [hover, setHover] = useState<number | null>(null);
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

  const gridlines = Array.from(
    { length: GRIDLINE_COUNT },
    (_, i) => padding.top + (innerH / (GRIDLINE_COUNT + 1)) * (i + 1)
  );
  const hovered = hover !== null ? points[hover] : undefined;

  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-xs text-gray-400">
          Last {data.length} {periodLabel}
        </span>
        <span className="text-base font-semibold text-gray-800">
          {formatValue(total)} <span className="text-xs font-normal text-gray-400">{totalLabel}</span>
        </span>
      </div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={ariaLabel}
        >
          <title>{ariaLabel}</title>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SEQUENTIAL_BLUE_FAINT} stopOpacity={0.7} />
              <stop offset="100%" stopColor={SEQUENTIAL_BLUE_FAINT} stopOpacity={0.05} />
            </linearGradient>
          </defs>

          {gridlines.map((y, i) => (
            <line
              key={i}
              x1={padding.left}
              y1={y}
              x2={padding.left + innerW}
              y2={y}
              stroke="#f0efec"
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          ))}

          {areaPath !== "" && <path d={areaPath} fill={`url(#${gradientId})`} />}
          {linePath !== "" && (
            <path
              d={linePath}
              fill="none"
              stroke={SEQUENTIAL_BLUE}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {hovered && (
            <line
              x1={hovered.x}
              y1={padding.top}
              x2={hovered.x}
              y2={padding.top + innerH}
              stroke={SEQUENTIAL_BLUE}
              strokeWidth={1}
              strokeDasharray="3 3"
              opacity={0.4}
            />
          )}

          {points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={p.total > 0 ? (hover === i ? 5 : 3) : 0}
                fill={SEQUENTIAL_BLUE}
                className="transition-all"
              />
              {hover === i && <circle cx={p.x} cy={p.y} r={8} fill={SEQUENTIAL_BLUE} opacity={0.15} />}
              {/* generous invisible hit-area, the visible dot alone is too small to hover precisely */}
              <circle
                cx={p.x}
                cy={p.y}
                r={10}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            </g>
          ))}

          <line
            x1={padding.left}
            y1={padding.top + innerH}
            x2={padding.left + innerW}
            y2={padding.top + innerH}
            stroke="#e5e7eb"
            strokeWidth={1}
          />
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+10px)] whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-xs shadow-lg"
            style={{ left: `${(hovered.x / width) * 100}%`, top: `${(hovered.y / height) * 100}%` }}
          >
            <div className="font-medium text-white">{formatValue(hovered.total)}</div>
            <div className="text-[10px] text-gray-300">{fmtDate(hovered.date)}</div>
          </div>
        )}
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 mt-1.5">
        <span>{data[0] && fmtDate(data[0].date)}</span>
        <span>{data[data.length - 1] && fmtDate(data[data.length - 1].date)}</span>
      </div>
    </div>
  );
}
