import type { AnalyticsBet } from "./analytics";
import { calculatePerformance } from "./parsers";

export type CalendarTone =
  | "inactive"
  | "even"
  | "gain1"
  | "gain2"
  | "gain3"
  | "loss1"
  | "loss2"
  | "loss3";

export type CalendarDay = {
  date: string;
  week: number;
  weekday: number;
  tone: CalendarTone;
  stats: ReturnType<typeof calculatePerformance> | null;
};

export const getCalendarTone = (
  profit: number,
  hasBets: boolean,
): CalendarTone => {
  if (!hasBets) return "inactive";
  if (profit === 0) return "even";

  const level = Math.abs(profit) < 2 ? 1 : Math.abs(profit) < 5 ? 2 : 3;
  return `${profit > 0 ? "gain" : "loss"}${level}` as CalendarTone;
};

export const buildProfitCalendar = (bets: AnalyticsBet[], year: number) => {
  const byDate = new Map<string, AnalyticsBet[]>();
  for (const bet of bets) {
    if (!bet.date.startsWith(`${year}-`)) continue;
    const bucket = byDate.get(bet.date) ?? [];
    bucket.push(bet);
    byDate.set(bet.date, bucket);
  }

  const start = new Date(Date.UTC(year, 0, 1));
  const startOffset = (start.getUTCDay() + 6) % 7;
  const days: CalendarDay[] = [];
  const months: { label: string; week: number }[] = [];

  for (
    const date = new Date(start), end = Date.UTC(year + 1, 0, 1);
    date.getTime() < end;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const isoDate = date.toISOString().slice(0, 10);
    const weekday = (date.getUTCDay() + 6) % 7;
    const week = Math.floor((days.length + startOffset) / 7);
    const betsOnDay = byDate.get(isoDate) ?? [];
    const stats = betsOnDay.length > 0 ? calculatePerformance(betsOnDay) : null;
    const profit = stats ? Number(stats.profit.toFixed(2)) : 0;

    if (date.getUTCDate() === 1) {
      months.push({
        label: date.toLocaleDateString("en-GB", {
          month: "short",
          timeZone: "UTC",
        }),
        week,
      });
    }

    days.push({
      date: isoDate,
      week,
      weekday,
      tone: getCalendarTone(profit, stats !== null),
      stats,
    });
  }

  return { days, months, weekCount: days.at(-1)!.week + 1 };
};
