"use client";
import styles from "./BetSelection.module.css";

import { useState } from "react";

import Checkbox from "@/components/ui/inputs/Checkbox";
import TextInput from "@/components/ui/inputs/TextInput";
import { BetType } from "@/lib/types/bets";
import { parseSelection, resolveSelectedOption } from "@/lib/utils/parsers";

import Moneyline from "./SelectionSections/Moneyline";
import ThreeWay from "./SelectionSections/ThreeWay";

type BetSelectionProps = {
  type: BetType;
  home: string;
  away: string;
  initialSelection?: string;
  initialLivebet?: boolean;
  inputError?: string[];
};

export default function BetSelection({
  type,
  home,
  away,
  initialSelection = "",
  initialLivebet = false,
  inputError = [],
}: BetSelectionProps) {
  const [selected, setSelected] = useState(() =>
    resolveSelectedOption(type, initialSelection, home, away),
  );

  const isInvalid = inputError && inputError.length > 0;
  const selection = parseSelection(type, selected, home, away);

  const renderSelection = () => {
    switch (type) {
      case "moneyline":
        return (
          <Moneyline
            home={home}
            away={away}
            selected={selected}
            onSelect={setSelected}
          />
        );

      case "three_way":
        return (
          <ThreeWay
            home={home}
            away={away}
            selected={selected}
            onSelect={setSelected}
          />
        );

      default:
        return (
          <TextInput
            label="Selection"
            name="selection"
            placeholder="Enter your selection"
            inputSize="sm"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            autoComplete="off"
          />
        );
    }
  };

  return (
    <section className={styles.bet_selections}>
      <h3 className="h4-style">
        {type === "bet_builder" ? "Selections" : "Selection"}
      </h3>
      {renderSelection()}
      <div className={styles.confirmed}>
        <p>{selection ? `Selected: ${selection}` : "No selection yet."}</p>
        {selection && (
          <div>
            <Checkbox
              name="livebet"
              label="livebet"
              defaultChecked={initialLivebet}
              variant="og"
            />
          </div>
        )}
      </div>
      {isInvalid && (
        <ul className={styles.input_error_wrapper} role="list">
          {inputError.map((e) => (
            <li key={e[0]} className={styles.input_error}>
              {e}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
