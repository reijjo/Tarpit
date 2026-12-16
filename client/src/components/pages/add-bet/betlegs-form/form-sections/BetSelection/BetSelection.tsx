"use client";
import styles from "./BetSelection.module.css";

import { useState } from "react";

import Checkbox from "@/components/ui/inputs/Checkbox";
import TextInput from "@/components/ui/inputs/TextInput";
import type {
  BetSelection as BetSelectionValue,
  BetType,
} from "@/lib/types/bets";
import { parseSelection, resolveSelectedOption } from "@/lib/utils/parsers";

import BetBuilder from "./SelectionSections/BetBuilder";
import Btts from "./SelectionSections/Btts";
import Handicap from "./SelectionSections/Handicap";
import Moneyline from "./SelectionSections/Moneyline";
import ThreeWay from "./SelectionSections/ThreeWay";
import Total from "./SelectionSections/Total";

type BetSelectionProps = {
  type: BetType;
  home: string;
  away: string;
  initialSelections?: BetSelectionValue[];
  initialLivebet?: boolean;
  inputError?: string[];
};

export default function BetSelection({
  type,
  home,
  away,
  initialSelections = [],
  initialLivebet = false,
  inputError = [],
}: BetSelectionProps) {
  const [singleInitialSelection] = initialSelections;
  const [selected, setSelected] = useState(() =>
    resolveSelectedOption(
      type,
      singleInitialSelection?.selection ?? "",
      home,
      away,
    ),
  );
  const [builderSelections, setBuilderSelections] = useState(
    () => initialSelections,
  );

  const isInvalid = inputError && inputError.length > 0;
  const selection =
    type === "bet_builder"
      ? builderSelections.map(({ selection }) => selection).join(", ")
      : parseSelection(type, selected, home, away);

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

      case "over":
        return (
          <Total market="Over" selected={selected} setSelected={setSelected} />
        );

      case "under":
        return (
          <Total market="Under" selected={selected} setSelected={setSelected} />
        );

      case "handicap":
        return (
          <Handicap
            home={home}
            away={away}
            selected={selected}
            setSelected={setSelected}
          />
        );

      case "btts":
        return <Btts selected={selected} setSelected={setSelected} />;

      case "bet_builder":
        return (
          <BetBuilder
            selections={builderSelections}
            onSelectionsChange={setBuilderSelections}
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
