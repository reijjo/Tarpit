import styles from "./PrefixSuffixInput.module.css";

import { type ComponentProps, type ReactNode, useId } from "react";

type PrefixSuffixInputProps = {
  label?: string;
  isOptional?: boolean;
  type?: string;
  inputSize?: "xs" | "sm" | "md" | "lg";
  inputError?: string[];
  prefix?: ReactNode;
  suffix?: ReactNode;
} & Omit<ComponentProps<"input">, "prefix">;

export default function PrefixSuffixInput({
  label,
  isOptional = true,
  type = "text",
  inputSize = "md",
  id,
  inputError = [],
  prefix,
  suffix,
  ...rest
}: PrefixSuffixInputProps) {
  const generatedId = useId();
  const inputid = id ?? generatedId;
  const isInvalid = inputError && inputError.length > 0;

  return (
    <div className={styles.text_input_wrapper}>
      {label && (
        <label htmlFor={inputid}>
          <span>{label}</span>{" "}
          {!isOptional && <span className={styles.required}>required</span>}
        </label>
      )}
      <div
        className={`${styles.input_container} ${styles[inputSize]} ${isInvalid ? styles.invalid_input : ""}`}
      >
        {prefix && (
          <span className={`${styles.addon} ${styles.prefix}`}>{prefix}</span>
        )}
        <input
          className={styles.input_field}
          {...rest}
          id={inputid}
          type={type}
        />
        {suffix && (
          <span className={`${styles.addon} ${styles.suffix}`}>{suffix}</span>
        )}
      </div>
      {isInvalid && (
        <ul className={styles.input_error_wrapper} role="list">
          {inputError.map((e) => (
            <li key={e} className={styles.input_error}>
              {e}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
