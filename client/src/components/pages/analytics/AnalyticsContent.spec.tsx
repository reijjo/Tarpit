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
  render(<AnalyticsContent bets={bets} categories={categories} tippers={[]} />);

  const views = screen.getByRole("group", { name: "Category chart view" });
  const lineBtn = within(views).getByRole("button", { name: "Line" });
  const barBtn = within(views).getByRole("button", { name: "Bar" });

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
  render(<AnalyticsContent bets={bets} categories={availableCategories} tippers={[]} />);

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
  render(<AnalyticsContent bets={bets} categories={categories} tippers={[]} />);

  expect(
    screen.getByRole("heading", { name: "Profit by bet type" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("heading", { name: "Profit by odds range" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("heading", { name: "Outcomes by bet type" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("heading", { name: "Profit by tipper" }),
  ).toBeTruthy();
});

test("calendar ignores the page date range while following category selection", () => {
  const earlierBet: Bet = {
    ...bets[0],
    id: 3,
    legs: [{ ...bets[0].legs[0], id: 31, betId: 3, eventDate: "2026-01-01" }],
  };
  render(<AnalyticsContent bets={[earlierBet, ...bets]} categories={categories} tippers={[]} />);

  fireEvent.change(screen.getByRole("combobox", { name: "Calendar year" }), {
    target: { value: "2026" },
  });
  fireEvent.change(screen.getByRole("combobox", { name: "Date range" }), {
    target: { value: "7" },
  });

  expect(screen.getByRole("button", { name: /Thursday, 1 January 2026, \+2\.00u/ })).toBeTruthy();

  fireEvent.click(within(screen.getByRole("group", { name: "Categories" })).getByRole("button", { name: "Football" }));
  expect(screen.getByRole("button", { name: /Thursday, 1 January 2026, no settled bets/ })).toBeTruthy();
});

test("personal records sit above the calendar and follow global filters", () => {
  const earlierBet: Bet = {
    ...bets[0],
    id: 3,
    stake: 10,
    legs: [{ ...bets[0].legs[0], id: 31, betId: 3, eventDate: "2026-01-01" }],
  };
  render(<AnalyticsContent bets={[earlierBet, ...bets]} categories={categories} tippers={[]} />);

  const records = screen.getByRole("region", { name: "Personal Records" });
  const winCard = within(records).getByText("Biggest win").closest("article")!;
  const headings = screen.getAllByRole("heading").map((heading) => heading.textContent);
  expect(headings.indexOf("Personal Records")).toBeLessThan(headings.indexOf("Daily profit calendar"));
  expect(within(winCard).getByText("+10.00u")).toBeTruthy();

  fireEvent.change(screen.getByRole("combobox", { name: "Date range" }), {
    target: { value: "7" },
  });
  expect(within(winCard).getByText("+2.00u")).toBeTruthy();

  fireEvent.click(within(screen.getByRole("group", { name: "Categories" })).getByRole("button", { name: "Football" }));
  expect(within(winCard).getByText("—")).toBeTruthy();
});
