import styles from "./SelectionSections.module.css";

import { SetStateAction } from "react";

import Radio from "@/components/ui/inputs/Radio";
import TextInput from "@/components/ui/inputs/TextInput";

type HandicapProps = {
  home: string;
  away: string;
  selected: string;
  setSelected: (value: SetStateAction<string>) => void;
};

export default function Handicap({
  home,
  away,
  selected,
  setSelected,
}: HandicapProps) {
  const homeName = home.trim() || "Home";
  const awayName = away.trim() || "Away";

  const QUICK_LINES = [
    `${homeName} -1.5`,
    `${homeName} +1.5`,
    `${awayName} -1.5`,
    `${awayName} +1.5`,
  ];

  return (
    <div className={styles.with_input}>
      <div className={`${styles.quick_buttons} ${styles.quick_handicap}`}>
        {QUICK_LINES.map((line) => (
          <Radio
            key={line}
            name="quick_total"
            value={line}
            label={line}
            checked={selected === line}
            onChange={() => setSelected(line)}
          />
        ))}
      </div>
      <TextInput
        inputSize="sm"
        placeholder={`e.g. ${homeName} +5.5`}
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
      />
      <input type="hidden" name="selection" value={selected} />
    </div>
  );
}
