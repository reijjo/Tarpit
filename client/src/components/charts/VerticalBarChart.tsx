"use client";

import styles from "./charts.module.css";

import type { ReactNode } from "react";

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

export type VerticalBarItem = {
  label: string;
  value: number;
};

type VerticalBarChartProps<T extends VerticalBarItem> = {
  data: T[];
  unit?: string;
  emptyMessage?: string;
  valueFormatter?: (value: number) => string;
  renderTooltip?: (item: T) => ReactNode;
  yDomain?: [number, number];
  hideReferenceLine?: boolean;
  barColor?: string;
  valueLabel?: string;
};

export default function VerticalBarChart<T extends VerticalBarItem>({
  data,
  unit = "u",
  emptyMessage = "No data for this period.",
  valueFormatter,
  renderTooltip,
  yDomain,
  hideReferenceLine = false,
  barColor,
  valueLabel = "Profit",
}: VerticalBarChartProps<T>) {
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

  const chartData = data.map((item) => ({
    ...item,
    fill:
      barColor ??
      (item.value >= 0 ? "var(--success-base)" : "var(--error-base)"),
  }));

  return (
    <div className={styles.chart_wrapper}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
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
            domain={yDomain ?? [-bound, bound]}
            axisLine={false}
            tickLine={false}
            width={52}
            tick={{ fill: "var(--text-light-s)", fontSize: 11 }}
            tickFormatter={(value) => `${Number(value)}${unit}`}
          />

          {!hideReferenceLine && (
            <ReferenceLine
              y={0}
              stroke="var(--text-light-xs)"
              strokeOpacity={0.75}
            />
          )}

          <Tooltip
            cursor={{ fill: "var(--card-b)", opacity: 0.25 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const item = payload[0].payload as T;

              if (renderTooltip) {
                return (
                  <div className={styles.tooltip}>{renderTooltip(item)}</div>
                );
              }

              return (
                <div className={styles.tooltip}>
                  <div className={styles.tooltip_label}>{item.label}</div>
                  <div className={styles.tooltip_row}>
                    <span>{valueLabel}</span>
                    <span>{formatValue(item.value)}</span>
                  </div>
                </div>
              );
            }}
          />

          <Bar dataKey="value" maxBarSize={32} radius={3} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
