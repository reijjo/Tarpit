import cardStyles from "./DashboardCard.module.css";
import styles from "./SummaryCards.module.css";

import { ChartNoAxesCombined, Coins, List, Percent } from "lucide-react";

import { getSummary } from "@/lib/services/dashboard";
import { formatStake } from "@/lib/utils/parsers";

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
      <div className={`${styles.card_content} ${cardStyles.card}`}>
        <div className={styles.card_info}>
          <List size={34} />
          <div className={styles.card_details}>
            <p className={`${styles.card_number} font-nums`}>{totalBets}</p>
            <p className={styles.card_what}>Total bets</p>
          </div>
        </div>
      </div>

      <div className={`${styles.card_content} ${cardStyles.card}`}>
        <div className={styles.card_info}>
          <Coins size={34} />
          <div className={styles.card_details}>
            <p className={`${styles.card_number} font-nums`}>
              {formatStake(stake)}
            </p>
            <p className={styles.card_what}>Settled stake</p>
          </div>
        </div>
      </div>

      <div className={`${styles.card_content} ${cardStyles.card}`}>
        <div className={styles.card_info}>
          <Percent size={34} />
          <div className={styles.card_details}>
            <p className={`${styles.card_number} font-nums`}>
              {returnPercentage === null
                ? "—"
                : `${returnPercentage.toFixed(2)}%`}
            </p>
            <p className={styles.card_what}>Return %</p>
          </div>
        </div>
      </div>

      <div className={`${styles.card_content} ${cardStyles.card}`}>
        <div className={styles.card_info}>
          <ChartNoAxesCombined size={34} />
          <div className={styles.card_details}>
            <p className={`${styles.card_number} font-nums`}>
              {profit.toFixed(2)}u
            </p>
            <p className={styles.card_what}>Total profit</p>
          </div>
        </div>
      </div>
    </section>
  );
}
