"use client";

import { useId } from "react";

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

import type { RecentBet } from "@/lib/types/dashboard";
import { calculateProfitHistory } from "@/lib/utils/parsers";

type HistoryChartProps = {
  bets: RecentBet[];
};

export default function HistoryChart({ bets }: HistoryChartProps) {
  const data = calculateProfitHistory(bets);

  const gradientId = useId();

  const profits = data.map((item) => item.profit);

  const min = Math.min(0, ...profits);
  const max = Math.max(0, ...profits);

  const offset = max === min ? 0 : max / (max - min);

  let lineColor = "var(--text-light-muted)";

  if (min < 0 && max > 0) {
    lineColor = `url(#${gradientId})`;
  } else if (max > 0) {
    lineColor = "var(--success-base)";
  } else if (min < 0) {
    lineColor = "var(--error-base)";
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart
        data={data}
        margin={{ top: 10, right: 10, bottom: 0, left: 0 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset={offset} stopColor="var(--success-base)" />
            <stop offset={offset} stopColor="var(--error-base)" />
          </linearGradient>
        </defs>

        <CartesianGrid
          vertical={false}
          stroke="var(--card-b)"
          strokeDasharray="3 3"
        />

        <XAxis
          dataKey="date"
          axisLine={false}
          tickLine={false}
          tick={{
            fill: "var(--text-light-s)",
            fontSize: 12,
          }}
          tickMargin={10}
          minTickGap={30}
          tickFormatter={(date: string) =>
            date.slice(5).split("-").reverse().join("/")
          }
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{
            fill: "var(--text-light-s)",
            fontSize: 12,
          }}
          width={45}
          unit="u"
        />

        <ReferenceLine
          y={0}
          stroke="var(--text-light-muted)"
          strokeDasharray="4 4"
          ifOverflow="extendDomain"
        />

        <Tooltip
          contentStyle={{
            background: "var(--primary-dark)",
            border: "1px solid var(--card-b)",
            borderRadius: "var(--radius-md)",
            fontSize: "0.875rem",
          }}
          labelStyle={{
            color: "var(--text-light-muted)",
          }}
          labelFormatter={(date) => String(date).split("-").reverse().join("/")}
          formatter={(value) => [`${Number(value).toFixed(2)}u`, "Profit"]}
        />

        <Line
          type="linear"
          dataKey="profit"
          stroke={lineColor}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: "var(--text-light)" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
