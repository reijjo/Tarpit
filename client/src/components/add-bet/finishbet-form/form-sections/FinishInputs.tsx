import styles from "./FinishInputs.module.css";

import TextInput from "@/components/ui/inputs/TextInput";
import { AddBetDetailsValues, AddBetState } from "@/lib/forms/addbet-state";

type FinishInputsProps = {
  details: AddBetDetailsValues;
  formState: AddBetState;
};

export default function FinishInputs({
  details,
  formState,
}: FinishInputsProps) {
  return (
    <>
      <div className={styles.field_row}>
        <TextInput
          label="Bookmaker"
          inputSize="sm"
          placeholder="e.g. Bet365, Veikkaus"
          name="bookmaker"
          defaultValue={details.bookmaker}
          inputError={formState.errors.bookmaker}
          autoComplete="off"
        />

        <TextInput
          label="Tipper"
          inputSize="sm"
          placeholder="e.g. Self, Friend"
          name="tipper"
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
