import { describe, expect, test } from "bun:test";

import type { RecentBet } from "@/lib/types/dashboard";

import {
  calculatePerformance,
  calculateProfitHistory,
  formatStake,
  isAllDrawBet,
} from "./parsers";

const bet = (overrides: Partial<RecentBet>): RecentBet => ({
  id: 1,
  stake: "10",
  finalOdds: "2",
  finalType: "single",
  isAllDrawBet: false,
  status: "won",
  freebet: false,
  eventDate: "2026-01-01",
  ...overrides,
});

describe("dashboard calculations", () => {
  test("identifies three or more draw selections", () => {
    const draw = {
      betType: "three_way" as const,
      selections: [{ id: "1", selection: "Home/Away Draw", result: null }],
    };
    const home = {
      betType: "three_way" as const,
      selections: [{ id: "2", selection: "Home", result: null }],
    };
    expect(isAllDrawBet([draw, draw])).toBe(false);
    expect(isAllDrawBet([draw, draw, draw])).toBe(true);
    expect(isAllDrawBet([draw, draw, home])).toBe(false);
  });

  test("excludes all-draw bets only from average odds", () => {
    const stats = calculatePerformance([
      bet({ finalOdds: "2" }),
      bet({ finalOdds: "20", isAllDrawBet: true, status: "lost" }),
    ]);
    expect(stats.averageOdds).toBe(2);
    expect(stats.totalBets).toBe(2);
    expect(stats.totalStake).toBe(20);
    expect(stats.profit).toBe(0);
  });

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

  test("formats stake units without trailing zeros or leading zero under 1", () => {
    expect(formatStake(20)).toBe("20u");
    expect(formatStake("1.50")).toBe("1.5u");
    expect(formatStake(0.5)).toBe(".5u");
    expect(formatStake(1.25)).toBe("1.25u");
    expect(formatStake(0)).toBe("0u");
  });
});
