import styles from "./SelectionSections.module.css";

import { SetStateAction, useState } from "react";

import Button from "@/components/ui/button/Button";
import PrefixSuffixInput from "@/components/ui/inputs/PrefixSuffixInput";
import Radio from "@/components/ui/inputs/Radio";

const QUICK_LINES = ["Btts - Yes", "Btts - No"];

type BttsProps = {
  selected: string;
  setSelected: (value: SetStateAction<string>) => void;
};

export default function Btts({ selected, setSelected }: BttsProps) {
  const [alternative, setAlternative] = useState(false);
  const [pick, setPick] = useState("");

  return (
    <>
      {alternative ? (
        <div className={styles.with_input}>
          <PrefixSuffixInput
            prefix="Both teams to score"
            placeholder="e.g. 100"
            onChange={(e) => setPick(e.target.value)}
          />
          {pick && (
            <div className={styles.default}>
              {[`Btts ${pick} - Yes`, `Btts ${pick} - No`].map((line) => (
                <Radio
                  key={line}
                  name="selection"
                  value={line}
                  label={line}
                  checked={selected === line}
                  onChange={() => setSelected(line)}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className={styles.with_input}>
          <div className={styles.default}>
            {QUICK_LINES.map((l) => (
              <Radio
                key={l}
                name="selection"
                value={l}
                label={l}
                checked={selected === l}
                onChange={() => setSelected(l)}
              />
            ))}
          </div>
          <Button
            variant="outline"
            onClick={() => setAlternative(true)}
            className={styles.selection_btn}
          >
            Other options (e.g. Btts 2, Btts 100 etc)
          </Button>
        </div>
      )}
    </>
  );
}
