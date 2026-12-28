"use client";

import sharedStyles from "../AnalyticsContent.module.css";
import filterStyles from "../AnalyticsFilters.module.css";
import styles from "../AnalyticsPanel.module.css";
import chartStyles from "@/components/charts/charts.module.css";

import { useMemo, useState } from "react";

import DivergingBarChart, {
  type DivergingBarItem,
} from "@/components/charts/DivergingBarChart";
import MultiLineChart from "@/components/charts/MultiLineChart";
import Select from "@/components/ui/inputs/Select";
import type { BetOption, FinalType } from "@/lib/types/bets";
import {
  ANALYTICS_RANGES,
  type AnalyticsBet,
  type AnalyticsRange,
  CHART_COLORS,
  buildProfitSeries,
  formatShortDate,
  formatUnits,
  getCategories,
  getDateRange,
  getTipperOptions,
} from "@/lib/utils/analytics";
import { FINAL_TYPE_OPTIONS } from "@/lib/utils/bet-options";

import ChartViewToggle, { type ChartView } from "../ChartViewToggle";
import { toggleSelection } from "../toggleSelection";

export default function FilteredProfitPanel({
  bets,
  tippers = [],
}: {
  bets: AnalyticsBet[];
  tippers?: BetOption[];
}) {
  const [range, setRange] = useState<AnalyticsRange>("all");
  const [types, setTypes] = useState<FinalType[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTippers, setSelectedTippers] = useState<(number | null)[]>([]);
  const [view, setView] = useState<ChartView>("line");

  const categories = useMemo(() => getCategories(bets), [bets]);
  const tipperOptions = useMemo(
    () => getTipperOptions(bets, tippers),
    [bets, tippers],
  );
  const bounds = useMemo(() => getDateRange(bets, range), [bets, range]);
  const activeCategories = selectedCategories.length
    ? selectedCategories
    : categories;
  const filtered = useMemo(
    () =>
      bets.filter(
        (bet) =>
          bounds &&
          bet.date >= bounds.start &&
          bet.date <= bounds.end &&
          (types.length === 0 || types.includes(bet.finalType)) &&
          (selectedCategories.length === 0 ||
            selectedCategories.includes(bet.category)) &&
          (selectedTippers.length === 0 ||
            selectedTippers.includes(bet.tipperId)),
      ),
    [bets, bounds, types, selectedCategories, selectedTippers],
  );
  const data =
    bounds && filtered.length
      ? buildProfitSeries(filtered, bounds.start, bounds.end, activeCategories)
      : [];
  const series = activeCategories.map((category) => ({
    key: category,
    label: category,
    color: CHART_COLORS[categories.indexOf(category) % CHART_COLORS.length],
  }));
  const lastPoint = data.at(-1);
  const barData: DivergingBarItem[] = lastPoint
    ? series.map((item) => ({
        label: item.label,
        value: Number(lastPoint[item.key] ?? 0),
      }))
    : [];

  return (
    <section className={styles.panel}>
      <div className={styles.panel_header}>
        <h2 className={styles.panel_title}>Filtered profit by category</h2>
        <ChartViewToggle
          label="Filtered category chart view"
          view={view}
          onChange={setView}
        />
      </div>
      <p className={styles.subtitle}>
        {view === "line" ? "Cumulative" : "Net"} profit for each category.
        Multi-category bets appear under Mixed.
      </p>
      <div className={filterStyles.filters}>
        <Select<AnalyticsRange>
          aria-label="Filtered chart date range"
          inputSize="sm"
          options={ANALYTICS_RANGES}
          value={range}
          onChange={setRange}
        />
        <button
          type="button"
          className={filterStyles.reset}
          onClick={() => {
            setRange("all");
            setTypes([]);
            setSelectedCategories([]);
            setSelectedTippers([]);
          }}
        >
          Reset
        </button>
      </div>
      <div
        className={filterStyles.choices}
        role="group"
        aria-label="Filtered chart bet types"
      >
        <button
          type="button"
          className={sharedStyles.chip}
          aria-pressed={types.length === 0}
          onClick={() => setTypes([])}
        >
          All types
        </button>
        {FINAL_TYPE_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={sharedStyles.chip}
            aria-pressed={types.includes(value)}
            onClick={() =>
              setTypes((prev) =>
                toggleSelection(prev, value, FINAL_TYPE_OPTIONS.length),
              )
            }
          >
            {label}
          </button>
        ))}
      </div>
      {categories.length > 0 && (
        <div
          className={filterStyles.choices}
          role="group"
          aria-label="Filtered chart categories"
        >
          <button
            type="button"
            className={sharedStyles.chip}
            aria-pressed={selectedCategories.length === 0}
            onClick={() => setSelectedCategories([])}
          >
            All categories
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={sharedStyles.chip}
              aria-pressed={selectedCategories.includes(category)}
              onClick={() =>
                setSelectedCategories((prev) =>
                  toggleSelection(prev, category, categories.length),
                )
              }
            >
              {category}
            </button>
          ))}
        </div>
      )}
      {tipperOptions.length > 0 && (
        <div
          className={filterStyles.choices}
          role="group"
          aria-label="Filtered chart tippers"
        >
          <button
            type="button"
            className={sharedStyles.chip}
            aria-pressed={selectedTippers.length === 0}
            onClick={() => setSelectedTippers([])}
          >
            All tippers
          </button>
          {tipperOptions.map(({ id, label }) => (
            <button
              key={id ?? "none"}
              type="button"
              className={sharedStyles.chip}
              aria-pressed={selectedTippers.includes(id)}
              onClick={() =>
                setSelectedTippers((prev) =>
                  toggleSelection(prev, id, tipperOptions.length),
                )
              }
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {view === "line" && data.length > 0 && (
        <div className={chartStyles.legend}>
          {series.map((item) => (
            <span key={item.key} className={chartStyles.legend_item}>
              <i
                className={chartStyles.swatch}
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </span>
          ))}
        </div>
      )}
      {view === "line" ? (
        <MultiLineChart
          data={data}
          xKey="date"
          series={series}
          emptyMessage="No settled bets match these filters."
          xTickFormatter={formatShortDate}
          valueFormatter={formatUnits}
        />
      ) : (
        <DivergingBarChart
          data={barData}
          emptyMessage="No settled bets match these filters."
          valueFormatter={formatUnits}
        />
      )}
    </section>
  );
}
