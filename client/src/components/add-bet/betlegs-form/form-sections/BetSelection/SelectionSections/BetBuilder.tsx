import styles from "./SelectionSections.module.css";

import { useState } from "react";

import { Trash2 } from "lucide-react";

import Button from "@/components/ui/button/Button";
import PrefixSuffixInput from "@/components/ui/inputs/PrefixSuffixInput";
import type { BetSelection } from "@/lib/types/bets";

type BetBuilderProps = {
  selections: BetSelection[];
  onSelectionsChange: (selections: BetSelection[]) => void;
};

export default function BetBuilder({
  selections,
  onSelectionsChange,
}: BetBuilderProps) {
  const [draft, setDraft] = useState("");

  const addSelection = () => {
    const value = draft.trim();
    if (!value) return;

    onSelectionsChange([
      ...selections,
      { id: crypto.randomUUID(), selection: value, result: null },
    ]);
    setDraft("");
  };

  const removeSelection = (id: string) => {
    onSelectionsChange(selections.filter((selection) => selection.id !== id));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSelection();
    }
  };

  return (
    <div>
      <div className={styles.default}>
        <PrefixSuffixInput
          name="selectionDraft"
          inputSize="sm"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          suffix={
            <Button
              type="button"
              className={styles.add_button}
              variant="text"
              onClick={addSelection}
            >
              Add
            </Button>
          }
          placeholder="e.g LeBron 20+ points"
        />
      </div>
      {selections.length > 0 && (
        <ul className={styles.builder_selections}>
          {selections.map((selection) => (
            <li key={selection.id}>
              <span>{selection.selection}</span>
              <input
                type="hidden"
                name="selection"
                value={selection.selection}
              />
              <Button
                type="button"
                variant="text"
                aria-label={`Remove ${selection.selection}`}
                onClick={() => removeSelection(selection.id)}
              >
                <Trash2 size={16} />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
