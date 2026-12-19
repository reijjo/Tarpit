"use client";

import styles from "./RecentPerformance.module.css";

import { useState } from "react";

import Radio from "@/components/ui/inputs/Radio";
import type { DashboardPeriod, RecentBet } from "@/lib/types/dashboard";
import { calculatePerformance, filterBetsByPeriod } from "@/lib/utils/parsers";

type RecentPerformanceProps = {
  bets: RecentBet[];
};

const PERIOD_LABELS: Record<DashboardPeriod, string> = {
  today: "Today",
  yesterday: "Yesterday",
  "7days": "7 days",
  "30days": "30 days",
};

const PERIOD_OPTIONS = Object.entries(PERIOD_LABELS) as [
  DashboardPeriod,
  string,
][];

export default function RecentPerformance({ bets }: RecentPerformanceProps) {
  const [period, setPeriod] = useState<DashboardPeriod>("today");

  const filteredBets = filterBetsByPeriod(bets, period);
  const stats = calculatePerformance(filteredBets);

  console.log(period, filteredBets);

  return (
    <div className={styles.recent_performance}>
      <div className={styles.recent_radio}>
        {PERIOD_OPTIONS.map(([value, label]) => (
          <Radio
            key={value}
            name="dashboard-period"
            value={value}
            label={label}
            checked={period === value}
            onChange={() => setPeriod(value)}
            labelSize="sm"
          />
        ))}
      </div>

      <div className={styles.stats_grid}>
        <div className={styles.stat}>
          <p>Net profit</p>
          <span className="font-nums">
            {stats.profit > 0 && "+"}
            {stats.profit.toFixed(2)}u
          </span>
        </div>

        <div className={styles.stat}>
          <p>ROI</p>
          <span className="font-nums">
            {stats.roi !== null ? `${stats.roi.toFixed(2)}%` : "—"}
          </span>
        </div>

        <div className={styles.stat}>
          <p>Win rate</p>
          <span className="font-nums">
            {stats.winRate !== null ? `${stats.winRate.toFixed(2)}%` : "—"}
          </span>
        </div>

        <div className={styles.stat}>
          <p>Average odds</p>
          <span className="font-nums">
            {stats.averageOdds?.toFixed(2) ?? "—"}
          </span>
        </div>
      </div>

      <div className={styles.stats_footer}>
        <span>{stats.totalBets} bets</span>
        <span>{stats.won}W</span>
        <span>{stats.lost}L</span>
        <span>{stats.push} pushes</span>
        <span>{stats.pending} pending</span>
      </div>
    </div>
  );
}
