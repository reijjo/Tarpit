import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "bun:test";

import type { Bet } from "@/lib/types/bets";

import AnalyticsContent from "./AnalyticsContent";

afterEach(cleanup);

const bets: Bet[] = [
  {
    id: 1,
    userId: 1,
    stake: 2,
    finalOdds: 2,
    finalType: "single",
    bookmakerId: null,
    tipperId: null,
    status: "won",
    notes: null,
    freebet: false,
    isPickOfDay: false,
    legs: [
      {
        id: 11,
        betId: 1,
        categoryId: 1,
        homeTeam: "Home",
        awayTeam: "Away",
        eventDate: "2026-12-20",
        livebet: false,
        odds: "2",
        betType: "moneyline",
        selections: [],
        homeResult: null,
        awayResult: null,
        result: "won",
      },
    ],
  },
  {
    id: 2,
    userId: 1,
    stake: 1,
    finalOdds: 2,
    finalType: "single",
    bookmakerId: null,
    tipperId: null,
    status: "lost",
    notes: null,
    freebet: false,
    isPickOfDay: false,
    legs: [
      {
        id: 21,
        betId: 2,
        categoryId: 2,
        homeTeam: "Home",
        awayTeam: "Away",
        eventDate: "2026-12-21",
        livebet: false,
        odds: "2",
        betType: "moneyline",
        selections: [],
        homeResult: null,
        awayResult: null,
        result: "lost",
      },
    ],
  },
];

const categories = [
  { id: 1, name: "nba" },
  { id: 2, name: "football" },
];

test("profit by category toggles between line and bar chart views", () => {
  render(<AnalyticsContent bets={bets} categories={categories} />);

  const lineBtn = screen.getByRole("button", { name: "Line" });
  const barBtn = screen.getByRole("button", { name: "Bar" });

  expect(lineBtn.getAttribute("aria-pressed")).toBe("false");
  expect(barBtn.getAttribute("aria-pressed")).toBe("true");
  expect(
    screen.getByText("Net profit for each selected category"),
  ).toBeTruthy();

  fireEvent.click(lineBtn);

  expect(lineBtn.getAttribute("aria-pressed")).toBe("true");
  expect(barBtn.getAttribute("aria-pressed")).toBe("false");
  expect(
    screen.getByText("Running profit for each selected category"),
  ).toBeTruthy();

  fireEvent.click(barBtn);

  expect(barBtn.getAttribute("aria-pressed")).toBe("true");
  expect(
    screen.getByText("Net profit for each selected category"),
  ).toBeTruthy();
});

test.each([
  ["Uncategorized", [{ id: 1, name: "nba" }, { id: 2, name: "uncategorized" }]],
  ["Other", [{ id: 1, name: "nba" }]],
])("filters settled bets by %s", (category, availableCategories) => {
  render(<AnalyticsContent bets={bets} categories={availableCategories} />);

  const filter = within(screen.getByRole("group", { name: "Categories" })).getByRole(
    "button",
    { name: category },
  );
  fireEvent.click(filter);

  expect(filter.getAttribute("aria-pressed")).toBe("true");
  const settledCard = screen.getByText("Settled bets").closest("article")!;
  const winRateCard = screen.getByText("Win rate").closest("article")!;
  expect(within(settledCard).getByText("1")).toBeTruthy();
  expect(within(winRateCard).getByText("0.0%")).toBeTruthy();
});

test("renders profit by bet type, odds range, and outcomes by bet type panels", () => {
  render(<AnalyticsContent bets={bets} categories={categories} />);

  expect(
    screen.getByRole("heading", { name: "Profit by bet type" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("heading", { name: "Profit by odds range" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("heading", { name: "Outcomes by bet type" }),
  ).toBeTruthy();
});
