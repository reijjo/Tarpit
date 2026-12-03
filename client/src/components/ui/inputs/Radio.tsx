import styles from "./Radio.module.css";

import type { ComponentProps } from "react";

type RadioProps = {
  label: string;
} & ComponentProps<"input">;

export default function Radio({ label, ...rest }: RadioProps) {
  return (
    <label className={styles.radio}>
      <input {...rest} type="radio" />
      <span>{label}</span>
    </label>
  );
}
