import styles from "./ProfitCalendarPanel.module.css";
import panelStyles from "../AnalyticsPanel.module.css";

import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import Select from "@/components/ui/inputs/Select";
import { type AnalyticsBet, formatUnits } from "@/lib/utils/analytics";
import {
  type CalendarDay,
  type CalendarTone,
  buildProfitCalendar,
} from "@/lib/utils/analytics-calendar";
import { formatStake } from "@/lib/utils/parsers";

type ActiveDay = {
  day: CalendarDay;
  source: "pointer" | "focus" | "click";
  left: number;
  top: number;
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const LEGEND: { tone: CalendarTone; label: string }[] = [
  { tone: "inactive", label: "Inactive" },
  { tone: "even", label: "Break-even" },
  { tone: "gain1", label: "Gain <2u" },
  { tone: "gain2", label: "Gain 2–<5u" },
  { tone: "gain3", label: "Gain 5u+" },
  { tone: "loss1", label: "Loss <2u" },
  { tone: "loss2", label: "Loss 2–<5u" },
  { tone: "loss3", label: "Loss 5u+" },
];

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const formatCalendarDate = (isoDate: string) =>
  DATE_FORMATTER.format(new Date(`${isoDate}T00:00:00Z`));

export default function ProfitCalendarPanel({
  bets,
  selectedCategories,
}: {
  bets: AnalyticsBet[];
  selectedCategories: string[];
}) {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [active, setActive] = useState<ActiveDay | null>(null);
  const tooltipId = useId();

  const years = useMemo(
    () =>
      [...new Set([year, new Date().getFullYear(), ...bets.map((bet) => Number(bet.date.slice(0, 4)))])]
        .sort((a, b) => b - a)
        .map((value) => ({ value: String(value), label: String(value) })),
    [bets, year],
  );
  const calendarBets = useMemo(
    () =>
      selectedCategories.length === 0
        ? bets
        : bets.filter((bet) => selectedCategories.includes(bet.category)),
    [bets, selectedCategories],
  );
  const { days, months, weekCount } = useMemo(
    () => buildProfitCalendar(calendarBets, year),
    [calendarBets, year],
  );

  useEffect(() => {
    if (!active) return;

    const dismissOutside = (event: PointerEvent) => {
      if (!(event.target as Element).closest("[data-calendar-day]")) {
        setActive(null);
      }
    };
    const dismissEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    const dismiss = () => setActive(null);

    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissEscape);
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);

    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissEscape);
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [active]);

  const showDay = (
    day: CalendarDay,
    element: HTMLElement,
    source: ActiveDay["source"],
  ) => {
    const rect = element.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - 244));
    const top =
      window.innerHeight - rect.bottom >= 190
        ? rect.bottom + 8
        : Math.max(8, rect.top - 190);
    setActive({ day, source, left, top });
  };

  const activeStats = active?.day.stats;

  return (
    <section className={panelStyles.panel} aria-labelledby="profit-calendar-title">
      <div className={panelStyles.panel_header}>
        <div>
          <h2 id="profit-calendar-title" className={panelStyles.panel_title}>
            Daily profit calendar
          </h2>
          <p className={panelStyles.subtitle}>Profit by event date</p>
        </div>
        <Select
          aria-label="Calendar year"
          inputSize="sm"
          options={years}
          value={String(year)}
          onChange={(value) => {
            setYear(Number(value));
            setActive(null);
          }}
        />
      </div>

      <div className={styles.scroll} onScroll={() => setActive(null)}>
        <div className={styles.calendar}>
          <div className={styles.months} style={{ gridTemplateColumns: `repeat(${weekCount}, minmax(0, 1fr))` }}>
            {months.map((month) => (
              <span key={month.label} style={{ gridColumn: month.week + 1 }}>
                {month.label}
              </span>
            ))}
          </div>
          <div className={styles.body}>
            <div className={styles.weekdays} aria-hidden="true">
              {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
            </div>
            <div
              className={styles.days}
              style={{ gridTemplateColumns: `repeat(${weekCount}, minmax(0, 1fr))` }}
            >
              {days.map((day) => (
                <button
                  key={day.date}
                  type="button"
                  data-calendar-day
                  className={`${styles.day} ${styles[day.tone]}`}
                  style={{ gridColumn: day.week + 1, gridRow: day.weekday + 1 }}
                  aria-label={`${formatCalendarDate(day.date)}, ${day.stats ? formatUnits(Number(day.stats.profit.toFixed(2))) : "no settled bets"}`}
                  aria-describedby={active?.day.date === day.date ? tooltipId : undefined}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== "touch") showDay(day, event.currentTarget, "pointer");
                  }}
                  onPointerLeave={() => {
                    if (active?.day.date === day.date && active.source === "pointer") setActive(null);
                  }}
                  onFocus={(event) => showDay(day, event.currentTarget, "focus")}
                  onBlur={() => {
                    if (active?.day.date === day.date && active.source === "focus") setActive(null);
                  }}
                  onClick={(event) => {
                    if (active?.day.date === day.date && active.source === "click") {
                      setActive(null);
                    } else {
                      showDay(day, event.currentTarget, "click");
                    }
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.legend} aria-label="Calendar color legend">
        {LEGEND.map(({ tone, label }) => (
          <span key={tone} className={styles.legend_item}>
            <span className={`${styles.legend_swatch} ${styles[tone]}`} aria-hidden="true" />
            {label}
          </span>
        ))}
      </div>

      {active && createPortal(
        <div
          id={tooltipId}
          role="tooltip"
          className={styles.tooltip}
          style={{ left: active.left, top: active.top }}
        >
          <strong>{formatCalendarDate(active.day.date)}</strong>
          <div><span>Profit</span><span>{formatUnits(Number((activeStats?.profit ?? 0).toFixed(2)))}</span></div>
          <div><span>Settled bets</span><span>{activeStats?.totalBets ?? 0}</span></div>
          <div><span>Win/loss</span><span>{activeStats?.won ?? 0}–{activeStats?.lost ?? 0}</span></div>
          <div><span>Total staked</span><span>{formatStake(activeStats?.totalStake ?? 0)}</span></div>
          <div><span>ROI</span><span>{activeStats?.roi == null ? "—" : `${activeStats.roi.toFixed(1)}%`}</span></div>
        </div>,
        document.body,
      )}
    </section>
  );
}
