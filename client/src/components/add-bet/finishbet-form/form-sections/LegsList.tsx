import styles from "./LegsList.module.css";

import Checkbox from "@/components/ui/inputs/Checkbox";
import { AddBetDetailsValues, AddedLeg } from "@/lib/forms/addbet-state";
import { FinalType } from "@/lib/types/bets";
import { BET_TYPE_LABELS, FINAL_TYPE_LABELS } from "@/lib/utils/bet-options";

type LegsListProps = {
  legs: AddedLeg[];
  finalType: FinalType;
  details: AddBetDetailsValues;
};

export default function LegsList({ legs, finalType, details }: LegsListProps) {
  return (
    <>
      {legs.length > 0 && (
        <div className={styles.legs_summary}>
          <div className={styles.legs_header}>
            <h4 className="h6-style">{FINAL_TYPE_LABELS[finalType]}</h4>
            <div>
              <Checkbox
                label="Freebet"
                name="freebet"
                defaultChecked={details.freebet}
              />
            </div>
          </div>
          <ul className={styles.legs_list}>
            {legs.map((leg) => (
              <li key={leg.id} className={styles.leg_item}>
                <span>
                  {leg.homeTeam} vs {leg.awayTeam} —{" "}
                  {BET_TYPE_LABELS[leg.betType]}
                </span>
                <span className="font-nums">{leg.odds.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
