"use client";
import styles from "./SelectionSections.module.css";

import Radio from "@/components/ui/inputs/Radio";

type ThreeWayProps = {
  home: string;
  away: string;
  onSelect: (value: string) => void;
};

export default function ThreeWay({ home, away, onSelect }: ThreeWayProps) {
  return (
    <div className={styles.default}>
      <Radio
        name="selection"
        value={`${home.trim() || "Home"}`}
        label={`${home.trim() || "Home"}`}
        onChange={() => onSelect("home")}
      />
      <Radio
        name="selection"
        value={`${home.trim() || "Home"}/${away.trim() || "Away"} Draw`}
        label="Draw"
        onChange={() => onSelect("draw")}
      />
      <Radio
        name="selection"
        value={`${away.trim() || "Away"}`}
        label={`${away.trim() || "Away"}`}
        onChange={() => onSelect("away")}
      />
    </div>
  );
}
