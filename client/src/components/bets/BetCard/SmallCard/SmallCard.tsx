import styles from "./SmallCard.module.css";

import { Fragment } from "react";

import StatusDropdown from "@/components/bets/status-dropdown/StatusDropdown";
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
  "player_props",
]);

const formatLeg = (leg: BetLeg): string => {
  const selections = leg.selections
    .map((s) => formatStoredSelection(leg.betType, s.selection))
    .join(", ");

  return SINGLE_LINE_TYPES.has(leg.betType)
    ? selections
    : `${leg.homeTeam} / ${leg.awayTeam} - ${selections}`;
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
  const finalTypeLabel =
    finalType === "parlay_5_plus" ? "5+ Parlay" : FINAL_TYPE_LABELS[finalType];

  return (
    <div className={`${styles.small_card} ${styles[statusStyle]}`}>
      <div className={styles.small_card_content}>
        <button type="button" className={styles.open_button} onClick={onOpen}>
          <h2 className="font-nums">
            <span className="font-nums">{Number(stake)}u</span>{" "}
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
