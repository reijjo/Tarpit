import styles from "./SmallCard.module.css";

import { Fragment } from "react";

import StatusDropdown from "@/components/pages/bets/status-dropdown/StatusDropdown";
import { BET_STATUSES } from "@/lib/types/bets";
import type { BetLeg, BetStatus } from "@/lib/types/bets";
import {
  FINAL_TYPE_LABELS,
  getFinalTypeFromLegs,
} from "@/lib/utils/bet-options";
import { calculateProfit, formatStoredSelection } from "@/lib/utils/parsers";

type SmallCardProps = {
  stake: number;
  legs: BetLeg[];
  onOpen: () => void;
  onStatusChange: (status: BetStatus) => void;
  odds: number;
  status: BetStatus;
  statusStyle: "pending" | "won" | "lost" | "push";
};

const SINGLE_LINE_TYPES = new Set([
  "moneyline",
  "three_way",
  "handicap",
  "other",
  "correct_score",
  // "player_props",
]);

const formatLeg = (leg: BetLeg): string => {
  const selections = leg.selections
    .map((s) => formatStoredSelection(leg.betType, s.selection))
    .join(", ");

  if (SINGLE_LINE_TYPES.has(leg.betType)) {
    return selections;
  }

  if (leg.betType === "over") {
    return `${leg.homeTeam} / ${leg.awayTeam} - o${selections.replace(/^(over|o)\s*/i, "")}`;
  }

  if (leg.betType === "under") {
    return `${leg.homeTeam} / ${leg.awayTeam} - u${selections.replace(/^(under|u)\s*/i, "")}`;
  }

  return `${leg.homeTeam} / ${leg.awayTeam} - ${selections}`;
};

export default function SmallCard({
  status,
  onOpen,
  onStatusChange,
  stake,
  legs,
  odds,
  statusStyle,
}: SmallCardProps) {
  const finalType = getFinalTypeFromLegs(legs);
  const finalTypeLabel = FINAL_TYPE_LABELS[finalType];

  return (
    <div className={`${styles.small_card} ${styles[statusStyle]}`}>
      <div className={styles.small_card_content}>
        <button type="button" className={styles.open_button} onClick={onOpen}>
          <h2 className="font-nums">
            <span className={`font-nums ${styles.stake_u}`}>
              {Number(stake).toString().replace(/^0\./, ".")}u
            </span>{" "}
            <span className={styles.final_type}>{finalTypeLabel}</span>
          </h2>
          <span className={styles.parsed_bet}>
            {legs.map((leg, i) => (
              <Fragment key={leg.id}>
                {i > 0 && (
                  <span className={styles.separator} aria-hidden="true">
                    ·
                  </span>
                )}
                {formatLeg(leg)}
              </Fragment>
            ))}
          </span>
          <p className={`${styles.odds} font-nums`}>
            @ {Number(odds).toFixed(2)}
          </p>
        </button>
        <StatusDropdown
          value={status}
          options={BET_STATUSES}
          onChange={onStatusChange}
          selectedLabel={
            status === "pending"
              ? undefined
              : calculateProfit(stake, odds, status)
          }
        />
      </div>
    </div>
  );
}
