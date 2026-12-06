"use client";
import styles from "./SelectionSections.module.css";

import Radio from "@/components/ui/inputs/Radio";

type MoneylineProps = {
  home: string;
  away: string;
  selected: string;
  onSelect: (value: string) => void;
};

export default function Moneyline({
  home,
  away,
  selected,
  onSelect,
}: MoneylineProps) {
  return (
    <div className={styles.default}>
      <Radio
        name="selection"
        value={`${home.trim() || "Home"} ML`}
        label={`${home.trim() || "Home"} ML`}
        checked={selected === "home"}
        onChange={() => onSelect("home")}
      />
      <Radio
        name="selection"
        value={`${away.trim() || "Away"} ML`}
        label={`${away.trim() || "Away"} ML`}
        checked={selected === "away"}
        onChange={() => onSelect("away")}
      />
    </div>
  );
}
