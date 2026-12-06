import styles from "./PayoutRow.module.css";

import PrefixSuffixInput from "@/components/ui/inputs/PrefixSuffixInput";
import { AddBetState } from "@/lib/forms/addbet-state";

type PayoutRowProps = {
  stake: string;
  setStake: (value: string) => void;
  odds: number;
  formState: AddBetState;
};

export default function PayoutRow({
  stake,
  setStake,
  odds,
  formState,
}: PayoutRowProps) {
  const numericStake = Number(stake) || 0;
  const possibleWin = numericStake > 0 ? numericStake * odds : 0;

  return (
    <div className={styles.payout_row}>
      <div className={styles.stake_input}>
        <PrefixSuffixInput
          suffix={`× ${odds.toFixed(2)}`}
          label="Stake"
          isOptional={false}
          required
          type="number"
          step={0.01}
          min={0.01}
          placeholder="10.00"
          inputSize="sm"
          name="stake"
          value={stake}
          onChange={(e) => setStake(e.target.value)}
          inputError={formState.errors.stake}
          autoComplete="off"
        />
      </div>
      <div className={styles.payout_box}>
        <span className={styles.payout_label}>Possible Win</span>
        <strong className={`font-nums ${styles.payout_win}`}>
          {possibleWin.toFixed(2)}u
        </strong>
      </div>
    </div>
  );
}
