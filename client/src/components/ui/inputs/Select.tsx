import styles from "./Select.module.css";

import { type ComponentProps, useId } from "react";

import { ChevronDown, Info } from "lucide-react";

type SelectOption<T extends string> = {
  value: T;
  label: string;
};

type SelectProps<T extends string> = {
  label?: string;
  inputSize?: "sm" | "md" | "lg";
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  info?: boolean;
} & Omit<ComponentProps<"select">, "value" | "onChange">;

export default function Select<T extends string>({
  label,
  inputSize = "md",
  options,
  value,
  onChange,
  info = false,
  ...rest
}: SelectProps<T>) {
  const id = useId();

  return (
    <div className={styles.select_container}>
      <div className={styles.select_wrapper}>
        {label && <label htmlFor={id}>{label}</label>}
        <select
          id={id}
          className={`${styles.select} ${styles[inputSize]}`}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className={styles.down_icon}
          aria-hidden="true"
          size={16}
          color="black"
        />
      </div>
      {info && (
        <button className={styles.info_popover} type="button">
          <Info size={20} />
        </button>
      )}
    </div>
  );
}
