"use client";

import styles from "./History.module.css";

import { useState } from "react";

import { RecentBet } from "@/lib/types/dashboard";

import cardStyles from "../DashboardCard.module.css";
import HistoryBarChart from "./HistoryBarChart";
import HistoryChart from "./HistoryChart";

type HistoryContentProps = {
  bets: RecentBet[];
};

export default function HistoryContent({ bets }: HistoryContentProps) {
  const [linechart, setLinechart] = useState(true);

  return (
    <div className={`${cardStyles.card} ${cardStyles.stack}`}>
      <div className={styles.headers}>
        <h2 className="h5-style">90-day profit history</h2>
        <button onClick={() => setLinechart(!linechart)}>
          {linechart ? "Show barchart" : "Show linechart"}
        </button>
      </div>

      {linechart ? (
        <HistoryChart bets={bets} />
      ) : (
        <HistoryBarChart bets={bets} />
      )}
    </div>
  );
}
