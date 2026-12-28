import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, test } from "bun:test";

import type { AnalyticsBet } from "@/lib/utils/analytics";

import FilteredProfitPanel from "./FilteredProfitPanel";

afterEach(cleanup);

const bets: AnalyticsBet[] = [
  {
    id: 1,
    tipperId: null,
    date: "2026-12-20",
    category: "NBA",
    stake: 2,
    finalOdds: 2,
    finalType: "single",
    isAllDrawBet: false,
    status: "won",
    profit: 2,
    legs: [],
  },
  {
    id: 2,
    tipperId: null,
    date: "2026-12-21",
    category: "Football",
    stake: 1,
    finalOdds: 2,
    finalType: "double",
    isAllDrawBet: false,
    status: "lost",
    profit: -1,
    legs: [],
  },
];

test("filtered profit starts as a line chart and switches views", () => {
  render(<FilteredProfitPanel bets={bets} />);

  const views = screen.getByRole("group", {
    name: "Filtered category chart view",
  });
  const line = within(views).getByRole("button", { name: "Line" });
  const bar = within(views).getByRole("button", { name: "Bar" });

  expect(line.getAttribute("aria-pressed")).toBe("true");
  expect(bar.getAttribute("aria-pressed")).toBe("false");
  expect(screen.getByText(/Cumulative profit for each category/)).toBeTruthy();

  fireEvent.click(bar);
  expect(bar.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText(/Net profit for each category/)).toBeTruthy();

  fireEvent.click(line);
  expect(line.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText(/Cumulative profit for each category/)).toBeTruthy();
});

test("bar view follows the filtered bets and keeps the view after reset", () => {
  render(<FilteredProfitPanel bets={bets} />);

  const views = screen.getByRole("group", {
    name: "Filtered category chart view",
  });
  const bar = within(views).getByRole("button", { name: "Bar" });
  fireEvent.click(bar);

  const types = screen.getByRole("group", { name: "Filtered chart bet types" });
  fireEvent.click(within(types).getByRole("button", { name: "Treble" }));
  expect(screen.getByText("No settled bets match these filters.")).toBeTruthy();

  fireEvent.click(within(types).getByRole("button", { name: "Single" }));
  expect(screen.queryByText("No settled bets match these filters.")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Reset" }));
  expect(bar.getAttribute("aria-pressed")).toBe("true");
  expect(screen.queryByText("No settled bets match these filters.")).toBeNull();
});
