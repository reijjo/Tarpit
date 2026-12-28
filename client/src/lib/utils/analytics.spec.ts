import { describe, expect, test } from "bun:test";

import type { Bet } from "@/lib/types/bets";

import {
  buildBetTypeProfit,
  buildBetTypeStats,
  buildOddsRangeProfit,
  buildProfitSeries,
  buildTipperProfit,
  getCategories,
  getDateRange,
  toAnalyticsBets,
} from "./analytics";
import { buildPersonalRecords } from "./analytics-records";
import { calculatePerformance } from "./parsers";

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

  test("carries the all-draw exclusion into average odds", () => {
    const regular = makeBet(1, "won", [
      { categoryId: 1, eventDate: "2026-12-20" },
    ]);
    const allDraw = makeBet(
      2,
      "lost",
      Array(3).fill({ categoryId: 1, eventDate: "2026-12-20" }),
      1,
      20,
    );
    allDraw.legs = allDraw.legs.map((leg) => ({
      ...leg,
      betType: "three_way",
      selections: [{ id: "draw", selection: "Home/Away Draw", result: null }],
    }));

    const stats = calculatePerformance(
      toAnalyticsBets([regular, allDraw], categories),
    );
    expect(stats.averageOdds).toBe(2);
    expect(stats.totalBets).toBe(2);
  });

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

  test("groups settled bet profit by finalType", () => {
    const settled = toAnalyticsBets(
      [
        makeBet(1, "won", [{ categoryId: 1, eventDate: "2026-12-20" }], 2, 2),
        makeBet(
          2,
          "lost",
          [
            { categoryId: 1, eventDate: "2026-12-21" },
            { categoryId: 2, eventDate: "2026-12-21" },
          ],
          1,
          3,
        ),
      ],
      categories,
    );

    expect(buildBetTypeProfit(settled)).toEqual([
      { label: "Single", value: 2 },
      { label: "Double", value: -1 },
    ]);
  });

  test("groups tipper profit and keeps bets without a tipper", () => {
    const settled = toAnalyticsBets(
      [
        { ...makeBet(1, "won", [{ categoryId: 1, eventDate: "2026-12-20" }], 2), tipperId: 7 },
        { ...makeBet(2, "lost", [{ categoryId: 1, eventDate: "2026-12-21" }]), tipperId: 7 },
        makeBet(3, "lost", [{ categoryId: 1, eventDate: "2026-12-21" }]),
      ],
      categories,
    );

    expect(buildTipperProfit(settled, [{ id: 7, name: "Alex" }])).toEqual([
      { label: "Alex", value: 1, bets: 2 },
      { label: "No tipper", value: -1, bets: 1 },
    ]);
    expect(buildTipperProfit([], [])).toEqual([]);
  });

  test("buckets settled bets into non-overlapping odds ranges with stats", () => {
    const settled = toAnalyticsBets(
      [
        makeBet(1, "won", [{ categoryId: 1, eventDate: "2026-12-20" }], 2, 1.5),
        makeBet(2, "lost", [{ categoryId: 1, eventDate: "2026-12-21" }], 2, 1.7),
        makeBet(3, "won", [{ categoryId: 1, eventDate: "2026-12-22" }], 1, 5.5),
      ],
      categories,
    );

    const ranges = buildOddsRangeProfit(settled);
    expect(ranges.find((r) => r.label === "1.50–1.74")).toEqual({
      label: "1.50–1.74",
      profit: -1,
      bets: 2,
      winRate: 50,
      roi: -25,
    });
    expect(ranges.find((r) => r.label === "5.00+")).toEqual({
      label: "5.00+",
      profit: 4.5,
      bets: 1,
      winRate: 100,
      roi: 450,
    });
  });

  test("groups single-leg bets by selection type using the bet outcome", () => {
    const betA = makeBet(
      1,
      "lost",
      [
        { categoryId: 1, eventDate: "2026-12-20" },
        { categoryId: 1, eventDate: "2026-12-20" },
      ],
      1,
      3,
    );
    betA.legs[0].betType = "moneyline";
    betA.legs[0].result = "won";
    betA.legs[1].betType = "over";
    betA.legs[1].result = "pending";

    const betB = makeBet(2, "push", [{ categoryId: 1, eventDate: "2026-12-21" }]);
    betB.legs[0].betType = "over";
    betB.legs[0].result = "pending";

    const betC = makeBet(3, "won", [{ categoryId: 1, eventDate: "2026-12-22" }]);
    betC.legs[0].betType = "correct_score";
    betC.legs[0].result = "lost";

    const settled = toAnalyticsBets([betA, betB, betC], categories);

    expect(buildBetTypeStats(settled)).toEqual([
      {
        betType: "correct_score",
        label: "Correct Score",
        total: 1,
        won: 1,
        lost: 0,
        push: 0,
        winRate: 100,
      },
      {
        betType: "over",
        label: "Over",
        total: 1,
        won: 0,
        lost: 0,
        push: 1,
        winRate: null,
      },
    ]);
  });

  test("builds personal records from settled bets without counting legs separately", () => {
    const settled = toAnalyticsBets(
      [
        makeBet(6, "won", [
          { categoryId: 2, eventDate: "2026-01-06" },
          { categoryId: 2, eventDate: "2026-01-06" },
        ], 2),
        makeBet(1, "won", [{ categoryId: 1, eventDate: "2026-01-01" }], 2, 2),
        makeBet(2, "half_won", [
          { categoryId: 1, eventDate: "2026-01-01" },
          { categoryId: 2, eventDate: "2026-01-02" },
        ], 4, 3),
        makeBet(3, "won", [{ categoryId: 2, eventDate: "2026-01-03" }], 1, 5),
        makeBet(4, "push", [{ categoryId: 1, eventDate: "2026-01-04" }]),
        makeBet(5, "lost", [{ categoryId: 1, eventDate: "2026-01-05" }], 5),
        makeBet(7, "pending", [{ categoryId: 1, eventDate: "2026-01-07" }], 100, 100),
      ],
      categories,
    );

    const records = buildPersonalRecords(settled);
    expect(records.biggestWin?.id).toBe(2);
    expect(records.biggestLoss?.id).toBe(5);
    expect(records.highestWinningOdds?.id).toBe(3);
    expect(records.bestCategory).toEqual({ label: "Football", profit: 6, bets: 2 });
    expect(records.bestBetType).toEqual({ label: "Double", profit: 6, bets: 2 });
    expect(records.longestWinningStreak).toEqual({
      count: 3,
      profit: 10,
      startDate: "2026-01-01",
      endDate: "2026-01-03",
    });
    expect(buildPersonalRecords([])).toEqual({
      biggestWin: null,
      biggestLoss: null,
      highestWinningOdds: null,
      bestCategory: null,
      bestBetType: null,
      longestWinningStreak: null,
    });
  });
});
