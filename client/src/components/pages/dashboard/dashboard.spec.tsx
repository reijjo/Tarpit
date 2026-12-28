import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, spyOn, test } from "bun:test";

import * as betsService from "@/lib/services/bets";
import * as dashboardService from "@/lib/services/dashboard";
import type { Bet } from "@/lib/types/bets";
import type { RecentBet } from "@/lib/types/dashboard";

import HistoryContent from "./History/HistoryContent";
import Latest from "./Latest/Latest";
import RecentPerformance from "./RecentBets/RecentPerformance";
import SummaryCards from "./SummaryCards";
import WinChart from "./WinCard/WinChart";

afterEach(cleanup);

test("summary cards show all-time totals and return", async () => {
  const summary = spyOn(dashboardService, "getSummary").mockResolvedValue({
    success: true,
    data: {
      totalBets: 3,
      totalStake: 20,
      totalProfit: 5,
      won: 1,
      lost: 1,
      push: 0,
    },
  });
  try {
    render(await SummaryCards());
    for (const [label, value] of [
      ["Total bets", "3"],
      ["Settled stake", "20u"],
      ["Return %", "125.00%"],
      ["Total profit", "5.00u"],
    ]) {
      expect(screen.getByText(label).parentElement?.textContent).toContain(
        value,
      );
    }
  } finally {
    summary.mockRestore();
  }
});

test("return is unavailable without settled stake", async () => {
  const summary = spyOn(dashboardService, "getSummary").mockResolvedValue({
    success: true,
    data: {
      totalBets: 0,
      totalStake: 0,
      totalProfit: 0,
      won: 0,
      lost: 0,
      push: 0,
    },
  });
  try {
    render(await SummaryCards());
    expect(screen.getByText("Return %").parentElement?.textContent).toContain(
      "—",
    );
  } finally {
    summary.mockRestore();
  }
});

test("recent performance excludes multi-scores and all-draw bets from average odds", () => {
  const bet: RecentBet = {
    id: 1,
    stake: "10",
    finalOdds: "2",
    finalType: "single",
    isAllDrawBet: false,
    status: "won",
    freebet: false,
    eventDate: new Date().toLocaleDateString("sv-SE"),
  };
  render(
    <RecentPerformance
      bets={[
        bet,
        {
          ...bet,
          id: 2,
          finalType: "multiple_correct_scores",
          finalOdds: "10",
        },
        { ...bet, id: 3, finalOdds: "20", isAllDrawBet: true },
      ]}
    />,
  );
  expect(
    screen.getByText("Average odds").parentElement?.parentElement?.textContent,
  ).toContain("2.00");
  fireEvent.click(screen.getByRole("button", { name: "About average odds" }));
  expect(
    screen.getByText("Excluding multi-scores and 3+ all-draw bets"),
  ).toBeTruthy();
});

test("profit history switches between chart types", () => {
  render(<HistoryContent bets={[]} />);
  expect(
    screen.getByRole("heading", { name: "90-day profit history" }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Show barchart" }));
  expect(screen.getByRole("button", { name: "Show linechart" })).toBeTruthy();
});

test("bet results exclude pushes from the win rate", () => {
  render(<WinChart won={1} lost={1} push={2} />);
  expect(screen.getByText("50.0%")).toBeTruthy();
  expect(screen.getByText("4 settled bets")).toBeTruthy();
});

test("latest bets display profit only for settled bets", async () => {
  const base: Bet = {
    id: 1,
    userId: 1,
    stake: 10,
    finalOdds: 2,
    finalType: "single",
    bookmakerId: null,
    tipperId: null,
    status: "won",
    notes: null,
    freebet: false,
    isPickOfDay: false,
    legs: [],
  };
  const getBets = spyOn(betsService, "getBets").mockResolvedValue({
    success: true,
    data: [base, { ...base, id: 2, status: "pending" }],
  });
  try {
    render(await Latest());
    expect(getBets).toHaveBeenCalledWith(3);
    const items = screen.getAllByRole("listitem");
    expect(within(items[0]).getByText("+10.00u")).toBeTruthy();
    expect(items[1].textContent).toContain("Pending");
    expect(items[1].textContent).not.toContain("0.00u");
  } finally {
    getBets.mockRestore();
  }
});
