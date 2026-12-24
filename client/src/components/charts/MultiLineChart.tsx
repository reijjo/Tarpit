"use client";

import styles from "./charts.module.css";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ChartSeries = {
  key: string;
  label: string;
  color: string;
};

type MultiLineChartProps<T extends Record<string, string | number>> = {
  data: T[];
  xKey: string;
  series: ChartSeries[];
  unit?: string;
  syncId?: string;
  emptyMessage?: string;
  xTickFormatter?: (value: string) => string;
  valueFormatter?: (value: number) => string;
  onHoverIndex?: (index: number | null) => void;
};

export default function MultiLineChart<
  T extends Record<string, string | number>,
>({
  data,
  xKey,
  series,
  unit = "u",
  syncId,
  emptyMessage = "No data for this period.",
  xTickFormatter,
  valueFormatter,
  onHoverIndex,
}: MultiLineChartProps<T>) {
  if (data.length === 0 || series.length === 0) {
    return (
      <div className={styles.chart_wrapper}>
        <p className={styles.empty}>{emptyMessage}</p>
      </div>
    );
  }

  const formatValue =
    valueFormatter ??
    ((value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}${unit}`);

  return (
    <div className={styles.chart_wrapper}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          syncId={syncId}
          margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
          onMouseMove={(state) => {
            const idx = state.activeTooltipIndex;
            onHoverIndex?.(typeof idx === "number" ? idx : null);
          }}
          onMouseLeave={() => onHoverIndex?.(null)}
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--card-b)"
            strokeDasharray="3 3"
          />

          <XAxis
            dataKey={xKey}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--text-light-s)", fontSize: 11 }}
            tickMargin={10}
            minTickGap={30}
            tickFormatter={xTickFormatter}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--text-light-s)", fontSize: 11 }}
            width={48}
            unit={unit}
          />

          <ReferenceLine
            y={0}
            stroke="var(--text-light-xs)"
            strokeOpacity={0.5}
            strokeDasharray="4 4"
            ifOverflow="extendDomain"
          />

          <Tooltip
            cursor={{
              stroke: "var(--text-light-xs)",
              strokeDasharray: "3 4",
              strokeOpacity: 0.65,
            }}
            contentStyle={{
              background: "var(--primary-dark)",
              border: "1px solid var(--card-bt)",
              borderRadius: "var(--radius-md)",
              fontSize: "0.875rem",
              textTransform: "capitalize",
            }}
            labelStyle={{
              color: "var(--text-light-xs)",
              textTransform: "capitalize",
            }}
            labelFormatter={(label) =>
              xTickFormatter ? xTickFormatter(String(label)) : String(label)
            }
            formatter={(value, name) => [
              formatValue(Number(value)),
              String(name),
            ]}
          />

          {series.map((item) => (
            <Line
              key={item.key}
              type="linear"
              dataKey={item.key}
              name={item.label}
              stroke={item.color}
              strokeWidth={2.2}
              dot={false}
              activeDot={{
                r: 4.5,
                fill: item.color,
                stroke: "var(--primary-xdark)",
                strokeWidth: 2,
              }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
