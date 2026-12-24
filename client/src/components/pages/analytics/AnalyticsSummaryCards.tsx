import styles from "./AnalyticsSummaryCards.module.css";

import { formatUnits } from "@/lib/utils/analytics";

type AnalyticsSummaryCardsProps = {
  profit: number;
  roi: number | null;
  winRate: number | null;
  settledCount: number;
};

export default function AnalyticsSummaryCards({
  profit,
  roi,
  winRate,
  settledCount,
}: AnalyticsSummaryCardsProps) {
  const tone = profit < 0 ? styles.negative : profit > 0 ? styles.positive : "";
  const cards = [
    { label: "Net profit", value: formatUnits(profit), tone },
    {
      label: "ROI",
      value: roi === null ? "—" : `${roi.toFixed(1)}%`,
      tone: roi === null ? "" : tone,
    },
    {
      label: "Win rate",
      value: winRate === null ? "—" : `${winRate.toFixed(1)}%`,
      tone: "",
    },
    { label: "Settled bets", value: String(settledCount), tone: "" },
  ];

  return (
    <div className={styles.cards}>
      {cards.map((card) => (
        <article key={card.label} className={styles.card}>
          <p className={styles.card_label}>{card.label}</p>
          <span className={`${styles.card_value} font-nums ${card.tone}`}>
            {card.value}
          </span>
        </article>
      ))}
    </div>
  );
}
