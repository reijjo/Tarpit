import { expect, test } from "bun:test";

import type { AnalyticsBet } from "./analytics";
import { buildProfitCalendar, getCalendarTone } from "./analytics-calendar";

const makeBet = (
  date: string,
  status: AnalyticsBet["status"],
  stake = 1,
): AnalyticsBet => ({
  id: 1,
  tipperId: null,
  date,
  category: "NBA",
  stake,
  finalOdds: 2,
  finalType: "single",
  isAllDrawBet: false,
  status,
  profit: status === "won" ? stake : status === "lost" ? -stake : 0,
  legs: [],
});

test("lays out a full leap year in Monday-first weeks", () => {
  const { days, months, weekCount } = buildProfitCalendar([], 2024);

  expect(days).toHaveLength(366);
  expect(days[0]).toMatchObject({ date: "2024-01-01", week: 0, weekday: 0, tone: "inactive" });
  expect(days.find((day) => day.date === "2024-02-29")).toMatchObject({ weekday: 3 });
  expect(days.at(-1)).toMatchObject({ date: "2024-12-31", week: 52, weekday: 1 });
  expect(weekCount).toBe(53);
  expect(months).toHaveLength(12);
});

test("aggregates same-day bets and distinguishes break-even from inactive", () => {
  const { days } = buildProfitCalendar(
    [makeBet("2024-01-02", "won", 2), makeBet("2024-01-02", "lost", 2), makeBet("2024-01-03", "won", 5)],
    2024,
  );

  expect(days[0].tone).toBe("inactive");
  expect(days[1].tone).toBe("even");
  expect(days[1].stats).toMatchObject({ totalBets: 2, won: 1, lost: 1, totalStake: 4, roi: 0 });
  expect(days[2].tone).toBe("gain3");
});

test("uses three intensity levels for either profit direction", () => {
  expect([1.99, 2, 4.99, 5].map((value) => getCalendarTone(value, true))).toEqual([
    "gain1", "gain2", "gain2", "gain3",
  ]);
  expect([-1.99, -2, -4.99, -5].map((value) => getCalendarTone(value, true))).toEqual([
    "loss1", "loss2", "loss2", "loss3",
  ]);
});
