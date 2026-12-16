"use client";

import styles from "./ModifyBetLegItem.module.css";

import { ChevronDown } from "lucide-react";

import Checkbox from "@/components/ui/inputs/Checkbox";
import Datalist from "@/components/ui/inputs/Datalist";
import Select from "@/components/ui/inputs/Select";
import TextInput from "@/components/ui/inputs/TextInput";
import type { ModifyBetLegValues } from "@/lib/forms/modifybet-state";
import type { BetOption, BetType } from "@/lib/types/bets";
import { BET_TYPE_LABELS, BET_TYPE_OPTIONS } from "@/lib/utils/bet-options";

type ModifyBetLegItemProps = {
  leg: ModifyBetLegValues;
  categories: BetOption[];
  errors?: Record<string, string[]>;
  onChange: (updated: ModifyBetLegValues) => void;
};

export default function ModifyBetLegItem({
  leg,
  categories,
  errors = {},
  onChange,
}: ModifyBetLegItemProps) {
  const updateField = <K extends keyof ModifyBetLegValues>(
    field: K,
    value: ModifyBetLegValues[K],
  ) => onChange({ ...leg, [field]: value });

  const updateSelection = (index: number, value: string) => {
    const nextSelections = leg.selections.map((sel, i) =>
      i === index ? { ...sel, selection: value } : sel,
    );
    updateField("selections", nextSelections);
  };

  return (
    <details className={styles.leg_details} name="bet-leg">
      <summary className={styles.leg_summary}>
        <span className={styles.leg_teams}>
          {leg.homeTeam} vs {leg.awayTeam}
        </span>
        <span className={styles.leg_meta}>
          <span>{leg.category || "Category"}</span>
          <span>{BET_TYPE_LABELS[leg.betType]}</span>
          <span className="font-nums">{Number(leg.odds || 0).toFixed(2)}</span>
          <ChevronDown className={styles.leg_chevron} size={14} aria-hidden />
        </span>
      </summary>

      <div className={styles.leg_body}>
        <div className={styles.leg_grid}>
          <Datalist
            inputSize="sm"
            label="Category"
            suggestions={categories.map((c) => c.name)}
            value={leg.category}
            onValueChange={(value) => updateField("category", value)}
            inputError={errors.category}
            autoComplete="off"
          />
          <Select<BetType>
            inputSize="sm"
            label="Bet Type"
            options={BET_TYPE_OPTIONS}
            value={leg.betType}
            onChange={(value) => updateField("betType", value)}
          />
          <TextInput
            inputSize="sm"
            label="Home Team"
            value={leg.homeTeam}
            onChange={(e) => updateField("homeTeam", e.target.value)}
            inputError={errors.homeTeam}
          />
          <TextInput
            inputSize="sm"
            label="Away Team"
            value={leg.awayTeam}
            onChange={(e) => updateField("awayTeam", e.target.value)}
            inputError={errors.awayTeam}
          />
          <TextInput
            inputSize="sm"
            label="Event Date"
            type="date"
            value={leg.eventDate}
            onChange={(e) => updateField("eventDate", e.target.value)}
            inputError={errors.eventDate}
          />
          <TextInput
            inputSize="sm"
            label="Odds"
            type="number"
            inputMode="decimal"
            step={0.01}
            min={0.01}
            value={leg.odds}
            onChange={(e) => updateField("odds", e.target.value)}
            inputError={errors.odds}
          />
        </div>

        <div className={styles.leg_extras}>
          <Checkbox
            label="Livebet"
            checked={leg.livebet}
            onChange={(e) => updateField("livebet", e.target.checked)}
          />
          <div className={styles.selections_grid}>
            {leg.selections.map((sel, index) => (
              <TextInput
                key={sel.id}
                inputSize="sm"
                label={
                  leg.selections.length > 1
                    ? `Selection ${index + 1}`
                    : "Selection"
                }
                value={sel.selection}
                onChange={(e) => updateSelection(index, e.target.value)}
                inputError={errors.selections}
              />
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}
