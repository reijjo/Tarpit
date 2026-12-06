"use client";
import styles from "./SelectionSections.module.css";

import Radio from "@/components/ui/inputs/Radio";

type ThreeWayProps = {
  home: string;
  away: string;
  selected: string;
  onSelect: (value: string) => void;
};

export default function ThreeWay({
  home,
  away,
  selected,
  onSelect,
}: ThreeWayProps) {
  return (
    <div className={styles.default}>
      <Radio
        name="selection"
        value={`${home.trim() || "Home"}`}
        label={`${home.trim() || "Home"}`}
        checked={selected === "home"}
        onChange={() => onSelect("home")}
      />
      <Radio
        name="selection"
        value={`${home.trim() || "Home"}/${away.trim() || "Away"} Draw`}
        label="Draw"
        checked={selected === "draw"}
        onChange={() => onSelect("draw")}
      />
      <Radio
        name="selection"
        value={`${away.trim() || "Away"}`}
        label={`${away.trim() || "Away"}`}
        checked={selected === "away"}
        onChange={() => onSelect("away")}
      />
    </div>
  );
}
