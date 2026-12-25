import styles from "./PersonalRecordsPanel.module.css";
import cardStyles from "../AnalyticsSummaryCards.module.css";
import panelStyles from "../AnalyticsPanel.module.css";

import type { AnalyticsBet } from "@/lib/utils/analytics";
import { formatShortDate, formatUnits } from "@/lib/utils/analytics";
import { buildPersonalRecords } from "@/lib/utils/analytics-records";

const formatRecordDate = (date: string) =>
  `${formatShortDate(date)} ${date.slice(0, 4)}`;

export default function PersonalRecordsPanel({ bets }: { bets: AnalyticsBet[] }) {
  const records = buildPersonalRecords(bets);
  const streak = records.longestWinningStreak;
  const cards = [
    {
      label: "Biggest win",
      value: records.biggestWin ? formatUnits(records.biggestWin.profit) : "—",
      detail: records.biggestWin
        ? `${formatRecordDate(records.biggestWin.date)} · ${records.biggestWin.category}`
        : "No winning bets",
      tone: cardStyles.positive,
    },
    {
      label: "Biggest loss",
      value: records.biggestLoss ? formatUnits(records.biggestLoss.profit) : "—",
      detail: records.biggestLoss
        ? `${formatRecordDate(records.biggestLoss.date)} · ${records.biggestLoss.category}`
        : "No losing bets",
      tone: cardStyles.negative,
    },
    {
      label: "Highest winning odds",
      value: records.highestWinningOdds
        ? records.highestWinningOdds.finalOdds.toFixed(2)
        : "—",
      detail: records.highestWinningOdds
        ? `${formatRecordDate(records.highestWinningOdds.date)} · ${formatUnits(records.highestWinningOdds.profit)} profit`
        : "No fully won bets",
      tone: "",
    },
    {
      label: "Best category",
      value: records.bestCategory?.label ?? "—",
      detail: records.bestCategory
        ? `${formatUnits(records.bestCategory.profit)} · ${records.bestCategory.bets} bets`
        : "No settled bets",
      tone: "",
    },
    {
      label: "Best bet type",
      value: records.bestBetType?.label ?? "—",
      detail: records.bestBetType
        ? `${formatUnits(records.bestBetType.profit)} · ${records.bestBetType.bets} bets`
        : "No settled bets",
      tone: "",
    },
    {
      label: "Longest winning streak",
      value: streak ? `${streak.count} ${streak.count === 1 ? "bet" : "bets"}` : "—",
      detail: streak
        ? `${formatRecordDate(streak.startDate)}–${formatRecordDate(streak.endDate)} · ${formatUnits(streak.profit)}`
        : "No winning bets",
      tone: "",
    },
  ];

  return (
    <section aria-labelledby="personal-records-title" className={styles.section}>
      <h2 id="personal-records-title" className={panelStyles.panel_title}>
        Personal Records
      </h2>
      <div className={styles.grid}>
        {cards.map((card) => (
          <article key={card.label} className={cardStyles.card}>
            <p className={cardStyles.card_label}>{card.label}</p>
            <span className={`${cardStyles.card_value} font-nums ${card.tone}`}>
              {card.value}
            </span>
            <p className={styles.detail}>{card.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
