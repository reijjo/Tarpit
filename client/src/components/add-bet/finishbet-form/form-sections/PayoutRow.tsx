import styles from "./PayoutRow.module.css";

import PrefixSuffixInput from "@/components/ui/inputs/PrefixSuffixInput";
import Radio from "@/components/ui/inputs/Radio";
import { AddBetState } from "@/lib/forms/addbet-state";

type PayoutRowProps = {
  stake: string;
  setStake: (value: string) => void;
  odds: number;
  formState: AddBetState;
};

const QUICK_LINES = ["0.5u", "1u", "2u", "3u"];

export default function PayoutRow({
  stake,
  setStake,
  odds,
  formState,
}: PayoutRowProps) {
  const numericStake = Number(stake) || 0;
  const possibleWin = numericStake > 0 ? numericStake * odds : 0;

  return (
    <div className={styles.payout_wrapper}>
      <h3 className="h6-style">Add stake</h3>
      <div className={styles.quick_buttons}>
        {QUICK_LINES.map((line) => (
          <Radio
            key={line}
            name="quick_stake"
            value={line}
            label={line}
            checked={stake === line.split("u")[0]}
            onChange={() => setStake(line.split("u")[0])}
            labelSize="sm"
          />
        ))}
      </div>
      <div className={styles.payout_row}>
        <div className={styles.stake_input}>
          <PrefixSuffixInput
            suffix={`× ${odds.toFixed(2)}`}
            isOptional={false}
            type="number"
            inputMode="decimal"
            step={0.01}
            min={0.01}
            placeholder="Add units (e.g. 1.5)"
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
    </div>
  );
}
