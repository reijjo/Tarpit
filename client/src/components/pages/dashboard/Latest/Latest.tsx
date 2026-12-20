import styles from "./Latest.module.css";
import cardStyles from "@/components/pages/dashboard/DashboardCard.module.css";

import { Fragment } from "react";

import { getBets } from "@/lib/services/bets";
import type { BetStatus } from "@/lib/types/bets";
import { FINAL_TYPE_LABELS } from "@/lib/utils/bet-options";
import { calculateProfit, formatBetLegSelection } from "@/lib/utils/parsers";

const STATUS_LABELS: Record<BetStatus, string> = {
  pending: "Pending",
  won: "Won",
  lost: "Lost",
  half_won: "Half won",
  half_lost: "Half lost",
  push: "Push",
};

export default async function Latest() {
  const response = await getBets(3);

  if (!response.success) {
    return (
      <section className={cardStyles.card}>
        <h2 className="h5-style">Latest bets</h2>
        <p>Ooops... Error loading latest bets.</p>
      </section>
    );
  }

  return (
    <section className={`${cardStyles.card} ${styles.latest}`}>
      <h2 className="h5-style">Latest bets</h2>
      {response.data.length === 0 ? (
        <p className={styles.empty}>No bets yet.</p>
      ) : (
        <ul className={styles.bets}>
          {response.data.map((bet) => (
            <li className={styles.bet} key={bet.id}>
              <div className={`${styles.bet_type} font-nums`}>
                <span className={styles.stake}>
                  {Number(bet.stake).toString().replace(/^0\./, ".")}u
                </span>
                <span className={styles.final_type}>
                  {FINAL_TYPE_LABELS[bet.finalType]}
                </span>
              </div>
              <span
                className={styles.selections}
                title={bet.legs.map(formatBetLegSelection).join(" · ")}
              >
                {bet.legs.map((leg, index) => (
                  <Fragment key={leg.id}>
                    {index > 0 && (
                      <span className={styles.separator} aria-hidden="true">
                        ·
                      </span>
                    )}
                    {formatBetLegSelection(leg)}
                  </Fragment>
                ))}
              </span>
              <span className={`${styles.odds} font-nums`}>
                @ {Number(bet.finalOdds).toFixed(2)}
              </span>
              <span className={`${styles.status} ${styles[bet.status]}`}>
                {STATUS_LABELS[bet.status]}
                {bet.status !== "pending" && (
                  <span className="font-nums">
                    {" "}
                    {calculateProfit(
                      Number(bet.stake),
                      Number(bet.finalOdds),
                      bet.status,
                    )}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
