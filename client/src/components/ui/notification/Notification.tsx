"use client";

import styles from "./Notification.module.css";

import { useEffect, useState } from "react";

const NOTIFICATION_DURATION_MS = 7_000;

type NotificationProps = {
  message: string;
  variant?: "info" | "warning" | "success" | "error";
  size?: "sm" | "md";
};

export default function Notification({
  message,
  variant = "info",
  size = "md",
}: NotificationProps) {
  return (
    <TimedNotification
      key={`${message}-${variant}`}
      message={message}
      variant={variant}
      size={size}
    />
  );
}

function TimedNotification({
  message,
  variant,
  size,
}: Required<NotificationProps>) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setIsVisible(false),
      NOTIFICATION_DURATION_MS,
    );

    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!isVisible) return null;

  const role =
    variant === "error" || variant === "warning" ? "alert" : "status";

  return (
    <div
      className={`${styles.notification} ${styles[variant]} ${styles[size]}`}
      role={role}
    >
      <p>{message}</p>
      <span className={styles.timer} aria-hidden="true" />
    </div>
  );
}
