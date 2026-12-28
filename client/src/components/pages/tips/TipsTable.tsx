import styles from "./TipsList.module.css";

import type { BetStatus } from "@/lib/types/bets";
import type { Tip } from "@/lib/types/tips";
import { BET_TYPE_LABELS, FINAL_TYPE_LABELS } from "@/lib/utils/bet-options";
import {
  calculateProfit,
  formatBetDate,
  formatStake,
  formatStoredSelection,
  getProfit,
  parseLeague,
} from "@/lib/utils/parsers";

type TipsTableProps = {
  tips: Tip[];
  emptyMessage: string;
  showProfit?: boolean;
};

const STATUS_LABELS: Record<BetStatus, string> = {
  pending: "Pending",
  won: "Won",
  lost: "Lost",
  half_won: "Half Won",
  half_lost: "Half Lost",
  push: "Push",
};

const getTipTypeLabel = (tip: Tip): string => {
  if (tip.legs.length === 1) {
    return BET_TYPE_LABELS[tip.legs[0].betType];
  }

  return FINAL_TYPE_LABELS[tip.finalType];
};

const getProfitClassName = (stake: number, odds: number, status: BetStatus) => {
  if (status === "pending") return "";

  const profit = getProfit(stake, odds, status);
  if (profit > 0) return styles.positive;
  if (profit < 0) return styles.negative;
  return "";
};

export default function TipsTable({
  tips,
  emptyMessage,
  showProfit = false,
}: TipsTableProps) {
  const headers = [
    "Date",
    "Game",
    "Sport",
    "Type",
    "Pick",
    "Result",
    "Stake",
    "Odds",
    "Status",
    ...(showProfit ? ["Profit"] : []),
  ];

  return (
    <div className={styles.table_scroll}>
      <table className={styles.tip_table}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tips.length === 0 ? (
            <tr>
              <td colSpan={headers.length} className={styles.empty_cell}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            tips.map((tip) => {
              const stake = Number(tip.stake);
              const odds = Number(tip.finalOdds);

              return (
                <tr key={tip.id}>
                  <td className="font-nums">{formatBetDate(tip.legs)}</td>
                  <td>
                    <div className={styles.stacked_cell}>
                      {tip.legs.map((leg) => (
                        <span key={leg.id}>
                          {leg.homeTeam} - {leg.awayTeam}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className={styles.stacked_cell}>
                      {tip.legs.map((leg) => (
                        <span key={leg.id}>
                          {leg.categoryName
                            ? parseLeague(leg.categoryName)
                            : "—"}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{getTipTypeLabel(tip)}</td>
                  <td>
                    <div className={styles.stacked_cell}>
                      {tip.legs.map((leg) => (
                        <span key={leg.id}>
                          {leg.selections
                            .map((selection) =>
                              formatStoredSelection(
                                leg.betType,
                                selection.selection,
                              ),
                            )
                            .join(", ")}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="font-nums">
                    <div className={styles.stacked_cell}>
                      {tip.legs.map((leg) => (
                        <span key={leg.id}>
                          {leg.homeResult !== null && leg.awayResult !== null
                            ? `${leg.homeResult} - ${leg.awayResult}`
                            : "—"}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="font-nums">{formatStake(stake)}</td>
                  <td className="font-nums">{odds.toFixed(2)}</td>
                  <td>
                    <span
                      className={`${styles.status_badge} ${styles[`status_${tip.status}`]}`}
                    >
                      {STATUS_LABELS[tip.status]}
                    </span>
                  </td>
                  {showProfit && (
                    <td
                      className={`font-nums ${getProfitClassName(stake, odds, tip.status)}`}
                    >
                      {tip.status === "pending"
                        ? "—"
                        : calculateProfit(stake, odds, tip.status)}
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
