import styles from "./TipsList.module.css";

import type { Tip } from "@/lib/types/tips";
import { calculatePerformance, isAllDrawBet } from "@/lib/utils/parsers";

type TipsSummaryProps = {
  tips: Tip[];
};

const getSignClassName = (value: number | null) => {
  if (value === null || value === 0) return "";
  return value > 0 ? styles.positive : styles.negative;
};

const formatSigned = (value: number, suffix: string) =>
  `${value > 0 ? "+" : ""}${value.toFixed(2)}${suffix}`;

export default function TipsSummary({ tips }: TipsSummaryProps) {
  const {
    profit,
    totalStake,
    roi,
    winRate,
    averageOdds,
    won,
    lost,
    push,
    pending,
  } = calculatePerformance(
    tips.map((tip) => ({ ...tip, isAllDrawBet: isAllDrawBet(tip.legs) })),
  );

  const settledCount = won + lost + push;

  return (
    <div className={styles.summary_grid}>
      <div className={styles.summary_card}>
        <p className={`${styles.summary_value} font-nums`}>{settledCount}</p>
        <p className={styles.summary_label}>
          Settled tips{pending > 0 ? ` (${pending} pending)` : ""}
        </p>
      </div>

      <div className={styles.summary_card}>
        <p className={`${styles.summary_value} font-nums`}>
          {won}–{lost}–{push}
        </p>
        <p className={styles.summary_label}>Record (W–L–P)</p>
      </div>

      <div className={styles.summary_card}>
        <p className={`${styles.summary_value} font-nums`}>
          {winRate === null ? "—" : `${winRate.toFixed(1)}%`}
        </p>
        <p className={styles.summary_label}>Win rate</p>
      </div>

      <div className={styles.summary_card}>
        <p className={`${styles.summary_value} font-nums`}>
          {totalStake.toFixed(2)}u
        </p>
        <p className={styles.summary_label}>Total stake</p>
      </div>

      <div className={styles.summary_card}>
        <p className={`${styles.summary_value} font-nums`}>
          {averageOdds === null ? "—" : averageOdds.toFixed(2)}
        </p>
        <p className={styles.summary_label}>Avg odds</p>
      </div>

      <div className={styles.summary_card}>
        <p
          className={`${styles.summary_value} font-nums ${getSignClassName(settledCount > 0 ? profit : null)}`}
        >
          {settledCount === 0 ? "—" : formatSigned(profit, "u")}
        </p>
        <p className={styles.summary_label}>Total profit</p>
      </div>

      <div className={styles.summary_card}>
        <p
          className={`${styles.summary_value} font-nums ${getSignClassName(roi)}`}
        >
          {roi === null ? "—" : formatSigned(roi, "%")}
        </p>
        <p className={styles.summary_label}>ROI</p>
      </div>
    </div>
  );
}
