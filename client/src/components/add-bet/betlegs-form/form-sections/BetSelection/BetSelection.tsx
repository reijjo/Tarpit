"use client";
import styles from "./BetSelection.module.css";

import { useState } from "react";

import Checkbox from "@/components/ui/inputs/Checkbox";
import { BetType } from "@/lib/types/bets";
import { parseSelection } from "@/lib/utils/parsers";

import Moneyline from "./SelectionSections/Moneyline";
import ThreeWay from "./SelectionSections/ThreeWay";

type BetSelectionProps = {
  type: BetType;
  home: string;
  away: string;
  inputError?: string[];
};

export default function BetSelection({
  type,
  home,
  away,
  inputError = [],
}: BetSelectionProps) {
  const [selected, setSelected] = useState("");

  const isInvalid = inputError && inputError.length > 0;
  const selection = parseSelection(type, selected, home, away);

  return (
    <section className={styles.bet_selections}>
      <h3 className="h4-style">
        {type === "bet_builder" ? "Selections" : "Selection"}
      </h3>
      {type === "moneyline" && (
        <Moneyline
          home={home}
          away={away}
          selected={selected}
          onSelect={setSelected}
        />
      )}
      {type === "three_way" && (
        <ThreeWay
          home={home}
          away={away}
          selected={selected}
          onSelect={setSelected}
        />
      )}
      <div className={styles.confirmed}>
        <p>{selection ? `Selected: ${selection}` : "No selection yet."}</p>
        {selection && (
          <div>
            <Checkbox
              name="livebet"
              label="livebet"
              defaultChecked={false}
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
