"use client";

import { formatPrice } from "@/lib/format";

const SEQUENTIAL_BLUE = "#2a78d6";
const SEQUENTIAL_BLUE_FAINT = "#cde2fb";

export default function SalesTrendChart({ data }: { data: { date: string; total: number }[] }) {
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

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xs text-gray-400">Last {data.length} days</span>
        <span className="text-sm font-medium text-gray-800">{formatPrice(total)} total</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="Daily sales trend, last 14 days"
      >
        <title>Daily sales trend</title>
        {areaPath !== "" && <path d={areaPath} fill={SEQUENTIAL_BLUE_FAINT} opacity={0.5} />}
        {linePath !== "" && (
          <path d={linePath} fill="none" stroke={SEQUENTIAL_BLUE} strokeWidth={2} strokeLinecap="round" />
        )}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.total > 0 ? 3 : 0} fill={SEQUENTIAL_BLUE}>
            <title>
              {new Date(p.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}: {formatPrice(p.total)}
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
        <span>{data[0] && new Date(data[0].date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</span>
        <span>
          {data[data.length - 1] &&
            new Date(data[data.length - 1].date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
        </span>
      </div>
    </div>
  );
}
