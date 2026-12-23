"use client";

import styles from "./charts.module.css";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type DivergingBarItem = {
  label: string;
  value: number;
};

type DivergingBarChartProps = {
  data: DivergingBarItem[];
  unit?: string;
  emptyMessage?: string;
  valueFormatter?: (value: number) => string;
};

export default function DivergingBarChart({
  data,
  unit = "u",
  emptyMessage = "No data for this period.",
  valueFormatter,
}: DivergingBarChartProps) {
  if (data.length === 0) {
    return (
      <div className={styles.chart_wrapper}>
        <p className={styles.empty}>{emptyMessage}</p>
      </div>
    );
  }

  const formatValue =
    valueFormatter ??
    ((value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}${unit}`);

  const maxAbs = Math.max(...data.map((item) => Math.abs(item.value)), 0);
  const bound = maxAbs === 0 ? 1 : Number((maxAbs * 1.15).toFixed(2));

  const chartData = [...data]
    .sort((a, b) => b.value - a.value)
    .map((item) => ({
      ...item,
      fill: item.value >= 0 ? "var(--success-base)" : "var(--error-base)",
    }));

  const chartHeight = Math.max(220, chartData.length * 38 + 44);

  return (
    <div className={styles.chart_wrapper} style={{ height: chartHeight }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={chartData}
          margin={{ top: 8, right: 16, bottom: 0, left: 4 }}
        >
          <CartesianGrid
            horizontal={false}
            stroke="var(--card-b)"
            strokeDasharray="3 3"
          />

          <XAxis
            type="number"
            domain={[-bound, bound]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--text-light-s)", fontSize: 11 }}
            tickFormatter={(value) => `${Number(value)}${unit}`}
          />

          <YAxis
            type="category"
            dataKey="label"
            axisLine={false}
            tickLine={false}
            width={88}
            tick={{ fill: "var(--text-light-s)", fontSize: 12 }}
          />

          <ReferenceLine
            x={0}
            stroke="var(--text-light-xs)"
            strokeOpacity={0.75}
          />

          <Tooltip
            cursor={{ fill: "var(--card-b)", opacity: 0.25 }}
            contentStyle={{
              background: "var(--primary-dark)",
              border: "1px solid var(--card-bt)",
              borderRadius: "var(--radius-md)",
              fontSize: "0.875rem",
            }}
            labelStyle={{ color: "var(--text-light-xs)" }}
            formatter={(value) => [formatValue(Number(value)), "Profit"]}
          />

          <Bar dataKey="value" maxBarSize={24} radius={3} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
