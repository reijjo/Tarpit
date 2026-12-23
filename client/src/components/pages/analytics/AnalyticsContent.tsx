"use client";

import chartStyles from "@/components/charts/charts.module.css";
import styles from "./AnalyticsContent.module.css";

import { useMemo, useState } from "react";

import CumulativeAreaChart from "@/components/charts/CumulativeAreaChart";
import DivergingBarChart, {
  type DivergingBarItem,
} from "@/components/charts/DivergingBarChart";
import MultiLineChart, {
  type ChartSeries,
} from "@/components/charts/MultiLineChart";
import Select from "@/components/ui/inputs/Select";
import type { Bet, BetOption } from "@/lib/types/bets";
import {
  ANALYTICS_RANGES,
  type AnalyticsChartPoint,
  type AnalyticsRange,
  buildProfitSeries,
  CHART_COLORS,
  formatShortDate,
  formatUnits,
  getCategories,
  getDateRange,
  toAnalyticsBets,
} from "@/lib/utils/analytics";
import { calculatePerformance } from "@/lib/utils/parsers";

type AnalyticsContentProps = {
  bets: Bet[];
  categories: BetOption[];
};

const SYNC_ID = "analytics-profit";

type CategoryChartView = "line" | "bar";

export default function AnalyticsContent({
  bets,
  categories,
}: AnalyticsContentProps) {
  const [range, setRange] = useState<AnalyticsRange>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [categoryView, setCategoryView] = useState<CategoryChartView>("line");

  const settled = useMemo(
    () => toAnalyticsBets(bets, categories),
    [bets, categories],
  );
  const allCategories = useMemo(() => getCategories(settled), [settled]);
  const activeCategories = selected.length > 0 ? selected : allCategories;
  const bounds = useMemo(() => getDateRange(settled, range), [settled, range]);

  const filtered = useMemo(() => {
    if (!bounds) return [];
    return settled.filter(
      (bet) =>
        bet.date >= bounds.start &&
        bet.date <= bounds.end &&
        (selected.length === 0 || selected.includes(bet.category)),
    );
  }, [settled, bounds, selected]);

  const stats = useMemo(() => calculatePerformance(filtered), [filtered]);
  const seriesData = useMemo(
    () =>
      bounds
        ? buildProfitSeries(
            filtered,
            bounds.start,
            bounds.end,
            activeCategories,
          )
        : [],
    [filtered, bounds, activeCategories],
  );

  const categorySeries: ChartSeries[] = activeCategories.map((category) => ({
    key: category,
    label: category,
    color:
      CHART_COLORS[allCategories.indexOf(category) % CHART_COLORS.length],
  }));

  const activePoint =
    hoverIndex !== null ? seriesData[hoverIndex] : seriesData.at(-1);

  const toggleCategory = (category: string) => {
    setSelected((prev) => {
      const next = prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category];
      return next.length === allCategories.length ? [] : next;
    });
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Analytics</h1>

      <div className={styles.filters}>
        <Select<AnalyticsRange>
          aria-label="Date range"
          inputSize="sm"
          options={ANALYTICS_RANGES}
          value={range}
          onChange={setRange}
        />

        {allCategories.length > 0 && (
          <div className={styles.choices} role="group" aria-label="Categories">
            <button
              type="button"
              className={styles.chip}
              aria-pressed={selected.length === 0}
              onClick={() => setSelected([])}
            >
              All
            </button>
            {allCategories.map((category) => (
              <button
                key={category}
                type="button"
                className={styles.chip}
                aria-pressed={selected.includes(category)}
                onClick={() => toggleCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className={styles.reset}
          onClick={() => {
            setRange("all");
            setSelected([]);
          }}
        >
          Reset
        </button>
      </div>

      <SummaryCards
        profit={stats.profit}
        roi={stats.roi}
        winRate={stats.winRate}
        settledCount={stats.totalBets}
      />

      <ChartPanels
        seriesData={seriesData}
        categorySeries={categorySeries}
        activePoint={activePoint}
        categoryView={categoryView}
        onCategoryViewChange={setCategoryView}
        periodLabel={
          bounds
            ? `${formatShortDate(bounds.start)} – ${formatShortDate(bounds.end)}`
            : "No settled bets yet"
        }
        categoryLabel={
          selected.length > 0 ? selected.join(" + ") : "All categories"
        }
        onHoverIndex={setHoverIndex}
      />

      <p className={styles.footer_note}>
        Each bet counts once. Multi-category bets appear under Mixed.
      </p>
    </div>
  );
}

function SummaryCards({
  profit,
  roi,
  winRate,
  settledCount,
}: {
  profit: number;
  roi: number | null;
  winRate: number | null;
  settledCount: number;
}) {
  const tone = profit < 0 ? styles.negative : profit > 0 ? styles.positive : "";
  const cards = [
    { label: "Net profit", value: formatUnits(profit), tone },
    {
      label: "ROI",
      value: roi === null ? "—" : `${roi.toFixed(1)}%`,
      tone: roi === null ? "" : tone,
    },
    {
      label: "Win rate",
      value: winRate === null ? "—" : `${winRate.toFixed(1)}%`,
      tone: "",
    },
    { label: "Settled bets", value: String(settledCount), tone: "" },
  ];

  return (
    <div className={styles.cards}>
      {cards.map((card) => (
        <article key={card.label} className={styles.card}>
          <p className={styles.card_label}>{card.label}</p>
          <span className={`${styles.card_value} font-nums ${card.tone}`}>
            {card.value}
          </span>
        </article>
      ))}
    </div>
  );
}

function ChartPanels({
  seriesData,
  categorySeries,
  activePoint,
  categoryView,
  onCategoryViewChange,
  periodLabel,
  categoryLabel,
  onHoverIndex,
}: {
  seriesData: AnalyticsChartPoint[];
  categorySeries: ChartSeries[];
  activePoint?: AnalyticsChartPoint;
  categoryView: CategoryChartView;
  onCategoryViewChange: (view: CategoryChartView) => void;
  periodLabel: string;
  categoryLabel: string;
  onHoverIndex: (index: number | null) => void;
}) {
  const categoryBarData: DivergingBarItem[] = activePoint
    ? categorySeries.map((item) => ({
        label: item.label,
        value: Number(activePoint[item.key] ?? 0),
      }))
    : [];

  return (
    <>
      <section className={styles.panel}>
        <div className={styles.panel_header}>
          <h2 className={styles.panel_title}>Cumulative profit</h2>
          {activePoint && (
            <output
              className={`${styles.readout} font-nums ${
                activePoint.total < 0 ? styles.readout_negative : ""
              }`}
            >
              {formatShortDate(activePoint.date)} ·{" "}
              {formatUnits(activePoint.total)}
            </output>
          )}
        </div>
        <p className={styles.subtitle}>
          {periodLabel} · {categoryLabel}
        </p>

        <CumulativeAreaChart
          data={seriesData}
          xKey="date"
          dataKey="total"
          syncId={SYNC_ID}
          emptyMessage="No settled bets in this range."
          xTickFormatter={formatShortDate}
          valueFormatter={formatUnits}
          onHoverIndex={onHoverIndex}
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panel_header}>
          <h2 className={styles.panel_title}>Profit by category</h2>
          <div className={styles.panel_actions}>
            {activePoint && (
              <span className={`${styles.asof} font-nums`}>
                {formatShortDate(activePoint.date)}
              </span>
            )}
            <div
              className={styles.view_toggle}
              role="group"
              aria-label="Category chart view"
            >
              <button
                type="button"
                className={styles.chip}
                aria-pressed={categoryView === "line"}
                onClick={() => onCategoryViewChange("line")}
              >
                Line
              </button>
              <button
                type="button"
                className={styles.chip}
                aria-pressed={categoryView === "bar"}
                onClick={() => onCategoryViewChange("bar")}
              >
                Bar
              </button>
            </div>
          </div>
        </div>
        <p className={styles.subtitle}>
          {categoryView === "line"
            ? "Running profit for each selected category"
            : "Net profit for each selected category"}
        </p>

        {categoryView === "line" ? (
          <>
            {categorySeries.length > 0 && activePoint && (
              <div className={chartStyles.legend}>
                {categorySeries.map((item) => (
                  <span
                    key={item.key}
                    className={`${chartStyles.legend_item} font-nums`}
                  >
                    <i
                      className={chartStyles.swatch}
                      style={{ backgroundColor: item.color }}
                    />
                    {item.label} {formatUnits(Number(activePoint[item.key] ?? 0))}
                  </span>
                ))}
              </div>
            )}

            <MultiLineChart
              data={seriesData}
              xKey="date"
              series={categorySeries}
              syncId={SYNC_ID}
              emptyMessage="No settled bets in this range."
              xTickFormatter={formatShortDate}
              valueFormatter={formatUnits}
              onHoverIndex={onHoverIndex}
            />
          </>
        ) : (
          <DivergingBarChart
            data={categoryBarData}
            emptyMessage="No settled bets in this range."
            valueFormatter={formatUnits}
          />
        )}
      </section>
    </>
  );
}
