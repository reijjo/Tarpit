import styles from "./SelectionList.module.css";

import { useState } from "react";

import StatusDropdown from "@/components/pages/bets/status-dropdown/StatusDropdown";
import Notification from "@/components/ui/notification/Notification";
import { updateBetSelectionResults } from "@/lib/actions/bets/bet-results";
import type { BetLeg, BetStatus } from "@/lib/types/bets";
import { formatStoredSelection } from "@/lib/utils/parsers";

type SelectionListProps = {
  pick: BetLeg;
};

export default function SelectionList({ pick }: SelectionListProps) {
  const [selections, setSelections] = useState(pick.selections);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const hasStatusDropdown =
    pick.betType === "bet_builder" || pick.betType === "player_props";

  const handleStatusChange = async (selectionId: string, result: BetStatus) => {
    const previousSelections = selections;
    const updatedSelections = selections.map((selection) =>
      selection.id === selectionId ? { ...selection, result } : selection,
    );

    setSelections(updatedSelections);
    setIsSaving(true);
    setSaveError("");

    const response = await updateBetSelectionResults(
      pick.betId,
      pick.id,
      updatedSelections,
    );

    if (response.success) {
      setSelections(response.data.selections);
    } else {
      setSelections(previousSelections);
      setSaveError(response.message ?? response.error);
    }

    setIsSaving(false);
  };

  return (
    <>
      {saveError && (
        <Notification message={saveError} variant="error" size="sm" />
      )}
      <ul className={styles.selection_list}>
        {selections.map((selection) => (
          <li key={selection.id}>
            <span className={styles.selection_text}>
              <span
                className={styles.selection_label}
                title={formatStoredSelection(pick.betType, selection.selection)}
              >
                {formatStoredSelection(pick.betType, selection.selection)}
              </span>
            </span>

            {hasStatusDropdown && (
              <StatusDropdown
                variant="selection"
                label={`${selection.selection} status`}
                value={selection.result ?? "pending"}
                options={["pending", "won", "lost"]}
                disabled={isSaving}
                onChange={(nextStatus) =>
                  handleStatusChange(selection.id, nextStatus)
                }
              />
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
