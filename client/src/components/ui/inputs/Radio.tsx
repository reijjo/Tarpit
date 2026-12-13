import styles from "./Radio.module.css";

import type { ComponentProps } from "react";

type RadioProps = {
  label: string;
  labelSize?: "sm" | "md";
} & ComponentProps<"input">;

export default function Radio({
  label,
  labelSize = "md",
  ...rest
}: RadioProps) {
  return (
    <label className={`${styles.radio} ${styles[labelSize]}`}>
      <input {...rest} type="radio" />
      <span>{label}</span>
    </label>
  );
}
