import { describe, expect, test } from "bun:test";

import type { Bet } from "@/lib/types/bets";

import {
  buildProfitSeries,
  getCategories,
  getDateRange,
  toAnalyticsBets,
} from "./analytics";

const makeBet = (
  id: number,
  status: Bet["status"],
  legs: { categoryId: number; eventDate: string }[],
  stake = 1,
  finalOdds = 2,
): Bet => ({
  id,
  userId: 1,
  stake,
  finalOdds,
  finalType: legs.length > 1 ? "double" : "single",
  bookmakerId: null,
  tipperId: null,
  status,
  notes: null,
  freebet: false,
  isPickOfDay: false,
  legs: legs.map((leg, index) => ({
    id: id * 10 + index,
    betId: id,
    categoryId: leg.categoryId,
    homeTeam: "Home",
    awayTeam: "Away",
    eventDate: leg.eventDate,
    livebet: false,
    odds: String(finalOdds),
    betType: "moneyline",
    selections: [],
    homeResult: null,
    awayResult: null,
    result: status,
  })),
});

describe("analytics helpers", () => {
  const categories = [
    { id: 1, name: "nba" },
    { id: 2, name: "football" },
  ];

  test("excludes pending bets, uses latest leg date, and groups multi-category bets as Mixed", () => {
    const settled = toAnalyticsBets(
      [
        makeBet(1, "pending", [{ categoryId: 1, eventDate: "2026-12-20" }]),
        makeBet(2, "won", [
          { categoryId: 1, eventDate: "2026-12-18" },
          { categoryId: 2, eventDate: "2026-12-20" },
        ]),
        makeBet(3, "lost", [{ categoryId: 1, eventDate: "2026-12-21" }], 2, 1.9),
      ],
      categories,
    );

    expect(settled).toHaveLength(2);
    expect(settled[0]).toMatchObject({
      id: 2,
      date: "2026-12-20",
      category: "Mixed",
      profit: 1,
    });
    expect(settled[1]).toMatchObject({
      id: 3,
      date: "2026-12-21",
      category: "NBA",
      profit: -2,
    });
    expect(getCategories(settled)).toEqual(["NBA", "Mixed"]);
  });

  test("computes date range bounds for 7 days and all time", () => {
    const settled = toAnalyticsBets(
      [
        makeBet(1, "won", [{ categoryId: 1, eventDate: "2026-11-01" }]),
        makeBet(2, "won", [{ categoryId: 1, eventDate: "2026-12-22" }]),
      ],
      categories,
    );

    expect(getDateRange(settled, "7", "2026-12-23")).toEqual({
      start: "2026-12-17",
      end: "2026-12-23",
    });
    expect(getDateRange(settled, "all", "2026-12-23")).toEqual({
      start: "2026-11-01",
      end: "2026-12-23",
    });
  });

  test("builds cumulative daily series for total and each category", () => {
    const settled = toAnalyticsBets(
      [
        makeBet(1, "won", [{ categoryId: 1, eventDate: "2026-12-20" }], 2, 2),
        makeBet(2, "lost", [{ categoryId: 2, eventDate: "2026-12-22" }], 1, 2),
      ],
      categories,
    );

    expect(
      buildProfitSeries(settled, "2026-12-20", "2026-12-22", [
        "NBA",
        "Football",
      ]),
    ).toEqual([
      { date: "2026-12-20", total: 2, NBA: 2, Football: 0 },
      { date: "2026-12-21", total: 2, NBA: 2, Football: 0 },
      { date: "2026-12-22", total: 1, NBA: 2, Football: -1 },
    ]);
  });
});
