import { describe, expect, test } from "bun:test";

import type { RecentBet } from "@/lib/types/dashboard";

import { calculatePerformance, calculateProfitHistory } from "./parsers";

const bet = (overrides: Partial<RecentBet>): RecentBet => ({
  id: 1,
  stake: "10",
  finalOdds: "2",
  finalType: "single",
  status: "won",
  freebet: false,
  eventDate: "2026-01-01",
  ...overrides,
});

describe("dashboard calculations", () => {
  test("calculates performance from settled results and counts pending bets", () => {
    const stats = calculatePerformance([
      bet({ status: "won" }),
      bet({ status: "lost" }),
      bet({ status: "half_won" }),
      bet({ status: "half_lost" }),
      bet({ status: "push" }),
      bet({ status: "pending" }),
    ]);
    expect(stats).toMatchObject({
      profit: 0,
      totalStake: 50,
      roi: 0,
      winRate: 50,
      totalBets: 6,
      won: 2,
      lost: 2,
      push: 1,
      pending: 1,
    });
    expect(calculatePerformance([bet({ status: "pending" })])).toMatchObject({
      roi: null,
      winRate: null,
    });
  });

  test("orders and accumulates settled profit by date", () => {
    expect(
      calculateProfitHistory([
        bet({ eventDate: "2026-01-03", status: "lost" }),
        bet({ eventDate: "2026-01-01", status: "won" }),
        bet({ eventDate: "2026-01-02", status: "pending" }),
        bet({ eventDate: "2026-01-01", status: "half_won" }),
      ]),
    ).toEqual([
      { date: "2026-01-01", profit: 15 },
      { date: "2026-01-03", profit: 5 },
    ]);
  });
});
