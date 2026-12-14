"use client";

import styles from "./Datalist.module.css";
import inputStyles from "./TextInput.module.css";

import { type ComponentProps, useId, useState } from "react";

import { parseLeague } from "@/lib/utils/parsers";

type DatalistProps = {
  label?: string;
  isOptional?: boolean;
  inputSize?: "xs" | "sm" | "md" | "lg";
  inputError?: string[];
  suggestions: string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
} & Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "list"
>;

function formatSuggestion(value: string) {
  return parseLeague(value).replace(/(^|\s)\p{L}/gu, (start) =>
    start.toUpperCase(),
  );
}

export default function Datalist({
  label,
  isOptional = true,
  inputSize = "md",
  inputError = [],
  suggestions,
  value,
  defaultValue = "",
  onValueChange,
  id,
  onFocus,
  onBlur,
  onKeyDown,
  className,
  ...rest
}: DatalistProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listId = `${generatedId}-list`;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const currentValue = value ?? internalValue;
  const matches = suggestions.filter((item) =>
    item.toLocaleLowerCase().includes(currentValue.toLocaleLowerCase()),
  );
  const visible = open && matches.length > 0;
  const activeIndex = active < matches.length ? active : -1;

  function updateValue(next: string) {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
    setActive(-1);
  }
  function select(next: string) {
    updateValue(formatSuggestion(next));
    setOpen(false);
  }

  return (
    <div className={inputStyles.text_input_wrapper}>
      {label && (
        <label htmlFor={inputId}>
          <span>{label}</span>
          {!isOptional && (
            <span className={inputStyles.required}>required</span>
          )}
        </label>
      )}
      <div className={styles.input_wrapper}>
        <input
          {...rest}
          id={inputId}
          className={`${inputStyles.text_input} ${inputStyles[inputSize]} ${inputError.length ? inputStyles.invalid_input : ""} ${className ?? ""}`}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={visible}
          aria-controls={visible ? listId : undefined}
          aria-activedescendant={
            visible && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          aria-invalid={inputError.length > 0 || undefined}
          value={currentValue}
          onChange={(event) => {
            updateValue(event.target.value);
            setOpen(true);
          }}
          onFocus={(event) => {
            setOpen(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setOpen(false);
            setActive(-1);
            onBlur?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            if (event.key === "Escape") {
              setOpen(false);
              setActive(-1);
            } else if (event.key === "ArrowDown" && matches.length) {
              event.preventDefault();
              setOpen(true);
              setActive((index) => Math.min(index + 1, matches.length - 1));
            } else if (event.key === "ArrowUp" && matches.length) {
              event.preventDefault();
              setOpen(true);
              setActive((index) =>
                index <= 0 ? matches.length - 1 : index - 1,
              );
            } else if (event.key === "Enter" && visible && activeIndex >= 0) {
              event.preventDefault();
              select(matches[activeIndex]);
            }
          }}
        />
        {visible && (
          <ul id={listId} role="listbox" className={styles.list}>
            {matches.map((item, index) => (
              <li
                key={`${item}-${index}`}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                className={styles.option}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(item)}
              >
                {formatSuggestion(item)}
              </li>
            ))}
          </ul>
        )}
      </div>
      {inputError.length > 0 && (
        <ul className={inputStyles.input_error_wrapper} role="list">
          {inputError.map((error, index) => (
            <li key={`${error}-${index}`} className={inputStyles.input_error}>
              {error}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
