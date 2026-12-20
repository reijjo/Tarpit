"use client";

import styles from "./WinChart.module.css";

import { useState } from "react";

import { Pie, PieChart, ResponsiveContainer, Sector } from "recharts";

type WinChartProps = {
  won: number;
  lost: number;
  push: number;
};

export default function WinChart({ won, lost, push }: WinChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const total = won + lost + push;
  const winRate = won + lost > 0 ? (won / (won + lost)) * 100 : null;

  const data = [
    {
      name: "Won",
      value: won,
      fill: "var(--success-light)",
    },
    {
      name: "Lost",
      value: lost,
      fill: "var(--error-light)",
    },
    {
      name: "Push",
      value: push,
      fill: "var(--warning-light)",
    },
  ];

  const chartData = data.filter((item) => item.value > 0);

  const hovered = hoveredIndex !== null ? chartData[hoveredIndex] : null;

  const percentage = hovered ? (hovered.value / total) * 100 : winRate;

  return (
    <div className={styles.win_chart}>
      {total > 0 ? (
        <div className={styles.chart_wrapper}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius="76%"
                outerRadius="90%"
                paddingAngle={chartData.length > 1 ? 3 : 0}
                cornerRadius={6}
                stroke="none"
                startAngle={90}
                endAngle={-270}
                onMouseEnter={(_, index) => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                shape={(props) => (
                  <Sector
                    {...props}
                    className={styles.sector}
                    style={{
                      color: chartData[props.index]?.fill,
                    }}
                  />
                )}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className={styles.chart_center}>
            <span
              className={`${styles.win_rate} font-nums`}
              style={{ color: hovered?.fill }}
            >
              {percentage !== null ? `${percentage.toFixed(1)}%` : "—"}
            </span>

            <span>{hovered ? `${hovered.name} share` : "Win rate"}</span>

            <span className={styles.settled}>
              {hovered
                ? `${hovered.value} of ${total} settled bets`
                : `${total} settled bets`}
            </span>
          </div>
        </div>
      ) : (
        <p className={styles.empty}>No settled bets yet.</p>
      )}

      <div className={styles.legend}>
        {data.map((item) => (
          <div key={item.name} className={styles.legend_item}>
            <span
              className={`${styles.legend_value} font-nums`}
              style={{ color: item.fill }}
            >
              {item.value}
            </span>
            <span>{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
