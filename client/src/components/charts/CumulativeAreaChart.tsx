"use client";

import styles from "./charts.module.css";

import { useId } from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type CumulativeAreaChartProps<T extends Record<string, string | number>> = {
  data: T[];
  xKey: string;
  dataKey: string;
  unit?: string;
  syncId?: string;
  emptyMessage?: string;
  xTickFormatter?: (value: string) => string;
  valueFormatter?: (value: number) => string;
  onHoverIndex?: (index: number | null) => void;
};

export default function CumulativeAreaChart<
  T extends Record<string, string | number>,
>({
  data,
  xKey,
  dataKey,
  unit = "u",
  syncId,
  emptyMessage = "No data for this period.",
  xTickFormatter,
  valueFormatter,
  onHoverIndex,
}: CumulativeAreaChartProps<T>) {
  const gradientId = useId();
  const strokeGradientId = `${gradientId}-stroke`;
  const fillGradientId = `${gradientId}-fill`;

  if (data.length === 0) {
    return (
      <div className={styles.chart_wrapper}>
        <p className={styles.empty}>{emptyMessage}</p>
      </div>
    );
  }

  const values = data.map((item) => Number(item[dataKey]));
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const zeroOffset = max === min ? 0 : max / (max - min);
  const opacityAtZero = 0.2 * (1 - zeroOffset);
  const hasPositiveValues = max > 0;
  const hasNegativeValues = min < 0;
  const defaultColor = hasNegativeValues
    ? hasPositiveValues
      ? `url(#${strokeGradientId})`
      : "var(--error-base)"
    : hasPositiveValues
      ? "var(--success-base)"
      : "var(--text-light-muted)";
  const formatValue =
    valueFormatter ??
    ((value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}${unit}`);

  return (
    <div className={styles.chart_wrapper}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          syncId={syncId}
          margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
          onMouseMove={(state) => {
            const idx = state.activeTooltipIndex;
            onHoverIndex?.(typeof idx === "number" ? idx : null);
          }}
          onMouseLeave={() => onHoverIndex?.(null)}
        >
          <defs>
            <linearGradient id={strokeGradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset={`${zeroOffset * 100}%`}
                stopColor="var(--success-base)"
              />
              <stop
                offset={`${zeroOffset * 100}%`}
                stopColor="var(--error-base)"
              />
            </linearGradient>
            <linearGradient id={fillGradientId} x1="0" y1="0" x2="0" y2="1">
              {hasPositiveValues && hasNegativeValues ? (
                <>
                  <stop
                    offset="0%"
                    stopColor="var(--success-light)"
                    stopOpacity={0.2}
                  />
                  <stop
                    offset={`${zeroOffset * 100}%`}
                    stopColor="var(--success-light)"
                    stopOpacity={opacityAtZero}
                  />
                  <stop
                    offset={`${zeroOffset * 100}%`}
                    stopColor="var(--error-light)"
                    stopOpacity={opacityAtZero}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--error-light)"
                    stopOpacity={0}
                  />
                </>
              ) : (
                <>
                  <stop
                    offset="0%"
                    stopColor={
                      hasNegativeValues
                        ? "var(--error-light)"
                        : hasPositiveValues
                          ? "var(--success-light)"
                          : "var(--text-light-muted)"
                    }
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="100%"
                    stopColor={
                      hasNegativeValues
                        ? "var(--error-light)"
                        : hasPositiveValues
                          ? "var(--success-light)"
                          : "var(--text-light-muted)"
                    }
                    stopOpacity={0}
                  />
                </>
              )}
            </linearGradient>
          </defs>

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
            }}
            labelStyle={{ color: "var(--text-light-xs)" }}
            labelFormatter={(label) =>
              xTickFormatter ? xTickFormatter(String(label)) : String(label)
            }
            formatter={(value) => [
              <span key="value" style={Number(value) < 0 ? { color: "var(--error-light)" } : undefined}>
                {formatValue(Number(value))}
              </span>,
              <span key="label" style={Number(value) < 0 ? { color: "var(--error-light)" } : undefined}>
                Total
              </span>,
            ]}
          />

          <Area
            type="linear"
            dataKey={dataKey}
            stroke={defaultColor}
            strokeWidth={2.2}
            fill={`url(#${fillGradientId})`}
            dot={false}
            activeDot={{
              r: 4.5,
              fill: "var(--text-light)",
              stroke: "var(--primary-xdark)",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
