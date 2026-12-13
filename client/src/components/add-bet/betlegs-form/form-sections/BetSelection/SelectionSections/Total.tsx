import styles from "./SelectionSections.module.css";

import { SetStateAction } from "react";

import PrefixSuffixInput from "@/components/ui/inputs/PrefixSuffixInput";
import Radio from "@/components/ui/inputs/Radio";

type TotalProps = {
  market: "Over" | "Under";
  selected: string;
  setSelected: (value: SetStateAction<string>) => void;
};

const QUICK_LINES = ["1.5", "2.5", "5.5", "6.5"];

export default function Total({ market, selected, setSelected }: TotalProps) {
  return (
    <div className={styles.with_input}>
      <div className={`${styles.quick_buttons}`}>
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
      <PrefixSuffixInput
        inputSize="sm"
        prefix={market}
        type="number"
        placeholder="e.g. 221.5"
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
      />
      <input
        type="hidden"
        name="selection"
        value={selected ? `${market === "Over" ? "o" : "u"}${selected}` : ""}
      />
    </div>
  );
}
