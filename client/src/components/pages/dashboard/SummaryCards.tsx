import styles from "./SummaryCards.module.css";

import { getSummary } from "@/lib/services/dashboard";

export default async function SummaryCards() {
  const response = await getSummary();

  if (!response.success) {
    return (
      <section className={styles.small_cards}>
        <p>Could not load dashboard summary.</p>
      </section>
    );
  }

  const { totalBets, totalStake, totalProfit } = response.data;

  const stake = Number(totalStake);
  const profit = Number(totalProfit);
  const returnPercentage = stake > 0 ? ((stake + profit) / stake) * 100 : null;

  return (
    <section className={styles.small_cards}>
      <p>Number of bets: {totalBets}</p>
      <p>Settled stake: {stake}u</p>
      <p>
        Return:{" "}
        {returnPercentage === null ? "—" : `${returnPercentage.toFixed(2)}%`}
      </p>
      <p>Total profit: {profit.toFixed(2)}u</p>
    </section>
  );
}
