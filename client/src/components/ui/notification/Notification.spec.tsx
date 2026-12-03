import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, jest, test } from "bun:test";

import Notification from "./Notification";

afterEach(cleanup);
afterEach(() => jest.useRealTimers());

test("renders an info notification with its message", () => {
  render(<Notification message="Saved successfully" />);

  expect(screen.getByRole("status").textContent).toContain(
    "Saved successfully",
  );
});

test("renders an error notification as an alert", () => {
  render(<Notification message="Could not save" variant="error" />);

  expect(screen.getByRole("alert").textContent).toContain("Could not save");
});

test("hides after seven seconds", async () => {
  jest.useFakeTimers();
  render(<Notification message="Saved successfully" />);

  await act(async () => {
    jest.advanceTimersByTime(7_000);
  });

  expect(screen.queryByRole("status")).toBeNull();
});
