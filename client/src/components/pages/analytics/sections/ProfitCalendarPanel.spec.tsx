import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "bun:test";

import type { AnalyticsBet } from "@/lib/utils/analytics";

import ProfitCalendarPanel from "./ProfitCalendarPanel";

afterEach(cleanup);

const makeBet = (
  id: number,
  category: string,
  status: AnalyticsBet["status"],
  stake: number,
): AnalyticsBet => ({
  id,
  tipperId: null,
  date: "2024-01-01",
  category,
  stake,
  finalOdds: 2,
  finalType: "single",
  isAllDrawBet: false,
  status,
  profit: status === "won" ? stake : -stake,
  legs: [],
});

test("offers the current year and bet years, and shows daily performance on tap", () => {
  render(
    <ProfitCalendarPanel
      bets={[makeBet(1, "NBA", "won", 2), makeBet(2, "NBA", "lost", 1)]}
      selectedCategories={[]}
    />,
  );

  const yearSelect = screen.getByRole("combobox", { name: "Calendar year" });
  expect((yearSelect as HTMLSelectElement).value).toBe(String(new Date().getFullYear()));
  fireEvent.change(yearSelect, { target: { value: "2024" } });

  const day = screen.getByRole("button", { name: /Monday, 1 January 2024, \+1\.00u/ });
  fireEvent.click(day);

  const tooltip = screen.getByRole("tooltip");
  expect(within(tooltip).getByText("+1.00u")).toBeTruthy();
  expect(within(tooltip).getByText("2")).toBeTruthy();
  expect(within(tooltip).getByText("1–1")).toBeTruthy();
  expect(within(tooltip).getByText("3.00u")).toBeTruthy();
  expect(within(tooltip).getByText("33.3%")).toBeTruthy();

  fireEvent.click(day);
  expect(screen.queryByRole("tooltip")).toBeNull();
});

test("applies category selection to the calendar", () => {
  const bets = [makeBet(1, "NBA", "won", 2)];
  const { rerender } = render(<ProfitCalendarPanel bets={bets} selectedCategories={[]} />);
  fireEvent.change(screen.getByRole("combobox", { name: "Calendar year" }), {
    target: { value: "2024" },
  });

  expect(screen.getByRole("button", { name: /Monday, 1 January 2024, \+2\.00u/ })).toBeTruthy();

  rerender(<ProfitCalendarPanel bets={bets} selectedCategories={["Football"]} />);
  const day = screen.getByRole("button", { name: /Monday, 1 January 2024, no settled bets/ });
  fireEvent.click(day);
  expect(within(screen.getByRole("tooltip")).getByText("—")).toBeTruthy();
});
