import styles from "./AddedLegsList.module.css";

import { Pencil, Trash2 } from "lucide-react";

import { AddedLeg } from "@/lib/forms/addbet-state";
import { formatStoredSelection } from "@/lib/utils/parsers";

type AddedLegsListProps = {
  legs: AddedLeg[];
  modify: (id: string) => void;
};

export default function AddedLegsList({ legs, modify }: AddedLegsListProps) {
  const legSelections = (leg: AddedLeg) => {
    const selections = leg.selections.map((s) =>
      formatStoredSelection(leg.betType, s.selection),
    );
    const parsed = selections.join(", ");
    return parsed;
  };

  return (
    <>
      {legs.length > 0 && (
        <div className={styles.added_legs}>
          <h4 className="h6-style">Added legs</h4>
          <ul className={styles.legs_ul}>
            {legs.map((leg) => (
              <li key={leg.id} className={styles.leg_item}>
                <p>
                  {/* {leg.homeTeam} vs. {leg.awayTeam} - {leg.betType} @{" "} */}
                  {legSelections(leg)} @{" "}
                  <span className="font-nums">{leg.odds.toFixed(2)}</span>
                </p>

                <div className={styles.icon_wrapper}>
                  <button type="button" onClick={() => modify(leg.id)}>
                    <Pencil size={14} />
                  </button>
                  <button
                    type="submit"
                    name="intent"
                    value={`remove-leg:${leg.id}`}
                    formNoValidate
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
