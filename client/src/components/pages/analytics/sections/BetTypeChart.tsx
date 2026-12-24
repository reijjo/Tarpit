"use client";

import chartStyles from "@/components/charts/charts.module.css";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { BetTypeStat } from "@/lib/utils/analytics";

type BetTypeChartItem = BetTypeStat & {
  wonPercent: number;
  lostPercent: number;
  voidPercent: number;
};

const outcomes = [
  { key: "wonPercent", countKey: "won", label: "Won", color: "var(--success-base)" },
  { key: "lostPercent", countKey: "lost", label: "Lost", color: "var(--error-base)" },
  { key: "voidPercent", countKey: "push", label: "Void", color: "var(--warning-base)" },
] as const;

export default function BetTypeChart({ stats }: { stats: BetTypeStat[] }) {
  const data: BetTypeChartItem[] = stats.map((item) => ({
    ...item,
    label: item.betType === "btts" ? "Btts" : item.label,
    wonPercent: (item.won / item.total) * 100,
    lostPercent: (item.lost / item.total) * 100,
    voidPercent: (item.push / item.total) * 100,
  }));

  if (data.length === 0) {
    return (
      <div className={chartStyles.chart_wrapper}>
        <p className={chartStyles.empty}>No settled single-leg bets in this range.</p>
      </div>
    );
  }

  return (
    <>
      <div className={chartStyles.legend}>
        {outcomes.map((outcome) => (
          <span key={outcome.key} className={chartStyles.legend_item}>
            <i
              className={chartStyles.swatch}
              style={{ backgroundColor: outcome.color }}
            />
            {outcome.label}
          </span>
        ))}
      </div>
      <div className={chartStyles.chart_wrapper}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 18, left: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--card-b)"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-35}
              textAnchor="end"
              height={48}
              tick={{ fill: "var(--text-light-s)", fontSize: 11 }}
            />
            <YAxis
              type="number"
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              width={52}
              tick={{ fill: "var(--text-light-s)", fontSize: 11 }}
              tickFormatter={(value) => `${Number(value)}%`}
            />
            <Tooltip
              cursor={{ fill: "var(--card-b)", opacity: 0.25 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0].payload as BetTypeChartItem;
                return (
                  <div className={chartStyles.tooltip}>
                    <div className={chartStyles.tooltip_label}>
                      {item.label}
                    </div>
                    <div className={chartStyles.tooltip_row}>
                      <span>Bets</span>
                      <span>{item.total}</span>
                    </div>
                    {outcomes.map((outcome) => (
                      <div
                        key={outcome.key}
                        className={chartStyles.tooltip_row}
                      >
                        <span>{outcome.label}</span>
                        <span>
                          {item[outcome.countKey]}
                          {` (${item[outcome.key].toFixed(1)}%)`}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              }}
            />
            {outcomes.map((outcome) => (
              <Bar
                key={outcome.key}
                dataKey={outcome.key}
                fill={outcome.color}
                maxBarSize={32}
                radius={3}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
