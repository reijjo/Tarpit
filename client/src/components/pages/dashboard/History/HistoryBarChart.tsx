"use client";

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

import type { RecentBet } from "@/lib/types/dashboard";
import { calculateProfitHistory } from "@/lib/utils/parsers";

type HistoryBarChartProps = {
  bets: RecentBet[];
};

export default function HistoryBarChart({ bets }: HistoryBarChartProps) {
  const data = calculateProfitHistory(bets).map((item) => ({
    ...item,
    fill: item.profit >= 0 ? "var(--success-base)" : "var(--error-base)",
  }));

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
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
          cursor={{
            fill: "var(--card-b)",
            opacity: 0.3,
          }}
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

        <Bar dataKey="profit" radius={2} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}
