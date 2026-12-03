import styles from "./Checkbox.module.css";

import { ComponentProps } from "react";

export type CheckboxProps = {
  label: string;
  variant?: "card" | "og";
} & ComponentProps<"input">;

export default function Checkbox({
  label,
  variant = "og",
  ...rest
}: CheckboxProps) {
  return (
    <label className={`${styles.cb} ${styles[variant]}`}>
      <input type="checkbox" {...rest} />
      <span>{label}</span>
    </label>
  );
}
