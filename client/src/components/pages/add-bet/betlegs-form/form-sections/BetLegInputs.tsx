import styles from "./BetLegInputs.module.css";

import { ChangeEvent, Dispatch, SetStateAction } from "react";

import Datalist from "@/components/ui/inputs/Datalist";
import Select from "@/components/ui/inputs/Select";
import TextInput from "@/components/ui/inputs/TextInput";
import { AddBetLegValues, AddBetState } from "@/lib/forms/addbet-state";
import { AddBetTeams, BetOption, BetType } from "@/lib/types/bets";
import { BET_TYPE_OPTIONS } from "@/lib/utils/bet-options";

type BetLegInputsProps = {
  currentLeg: AddBetLegValues;
  formState: AddBetState;
  type: BetType;
  setType: Dispatch<SetStateAction<BetType>>;
  setTeams: Dispatch<SetStateAction<AddBetTeams>>;
  categories: BetOption[];
};

export default function BetLegInputs({
  currentLeg,
  formState,
  type,
  setType,
  setTeams,
  categories,
}: BetLegInputsProps) {
  const today = new Date().toLocaleDateString("sv-SE");

  const handleTeams = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTeams((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <>
      <div className={styles.match_fields}>
        <TextInput
          label="Home Team"
          inputSize="sm"
          placeholder="Home"
          name="homeTeam"
          onChange={handleTeams}
          defaultValue={currentLeg.homeTeam}
          inputError={formState.errors.homeTeam}
          autoComplete="off"
        />
        <TextInput
          label="Away Team"
          inputSize="sm"
          placeholder="Away"
          name="awayTeam"
          onChange={handleTeams}
          defaultValue={currentLeg.awayTeam}
          inputError={formState.errors.awayTeam}
          autoComplete="off"
        />
      </div>

      <div className={styles.type_date_fields}>
        <Datalist
          label="Sport/League"
          inputSize="sm"
          suggestions={categories.map((category) => category.name)}
          placeholder="e.g. NHL, NBA, Premier League"
          name="category"
          defaultValue={currentLeg.category}
          inputError={formState.errors.category}
          autoComplete="off"
        />

        <Select
          label="bet type"
          inputSize="sm"
          options={BET_TYPE_OPTIONS}
          value={type}
          onChange={setType}
          name="betType"
          autoComplete="off"
          info
        />
      </div>

      <div className={`${styles.odds_league_fields} ${styles.number_input}`}>
        <TextInput
          label="Odds"
          isOptional={false}
          required
          type="number"
          inputMode="decimal"
          step={0.01}
          min={1}
          placeholder="1.91"
          inputSize="sm"
          name="odds"
          autoComplete="off"
          inputError={formState.errors.odds}
          defaultValue={currentLeg.odds || ""}
        />

        <TextInput
          label="Date"
          type="date"
          inputSize="sm"
          name="eventDate"
          defaultValue={currentLeg.eventDate || today}
          inputError={formState.errors.eventDate}
          autoComplete="off"
        />
      </div>
    </>
  );
}
