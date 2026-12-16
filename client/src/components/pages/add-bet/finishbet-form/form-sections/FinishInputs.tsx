import styles from "./FinishInputs.module.css";

import Datalist from "@/components/ui/inputs/Datalist";
import TextInput from "@/components/ui/inputs/TextInput";
import { AddBetDetailsValues, AddBetState } from "@/lib/forms/addbet-state";
import { BetOption } from "@/lib/types/bets";

type FinishInputsProps = {
  details: AddBetDetailsValues;
  formState: AddBetState;
  bookmakers: BetOption[];
  tippers: BetOption[];
};

export default function FinishInputs({
  details,
  formState,
  bookmakers,
  tippers,
}: FinishInputsProps) {
  return (
    <>
      <div className={styles.field_row}>
        <Datalist
          label="Bookmaker"
          inputSize="sm"
          placeholder="e.g. Bet365, Veikkaus"
          name="bookmaker"
          suggestions={bookmakers.map((b) => b.name)}
          defaultValue={details.bookmaker}
          inputError={formState.errors.bookmaker}
          autoComplete="off"
        />

        <Datalist
          label="Tipper"
          inputSize="sm"
          placeholder="e.g. Self, Friend"
          name="tipper"
          suggestions={tippers.map((t) => t.name)}
          defaultValue={details.tipper}
          inputError={formState.errors.tipper}
          autoComplete="off"
        />
      </div>

      <TextInput
        label="Notes"
        inputSize="sm"
        placeholder="Optional notes about the bet"
        name="notes"
        defaultValue={details.notes}
        inputError={formState.errors.notes}
        autoComplete="off"
      />
    </>
  );
}
