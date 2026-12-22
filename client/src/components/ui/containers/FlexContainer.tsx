import styles from "./FlexContainer.module.css";

import type { ComponentProps } from "react";

type FlexContainerProps = ComponentProps<"div"> & {
  direction?: "row" | "column";
  gap?: string;
  className?: string;
};

export default function FlexContainer({
  direction = "row",
  gap = "1rem",
  className,
  children,
  ...props
}: FlexContainerProps) {
  return (
    <div
      className={`${styles.flex_container} ${styles[direction]} ${styles[gap]} ${className ?? ""}`}
      {...props}
    >
      {children}
    </div>
  );
}
