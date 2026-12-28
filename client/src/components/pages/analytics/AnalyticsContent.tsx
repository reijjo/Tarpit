"use client";

import styles from "./AnalyticsContent.module.css";
import panelStyles from "./AnalyticsPanel.module.css";

import { useMemo, useState } from "react";

import type { ChartSeries } from "@/components/charts/MultiLineChart";
import type { Bet, BetOption } from "@/lib/types/bets";
import {
  type AnalyticsRange,
  CHART_COLORS,
  buildProfitSeries,
  formatShortDate,
  getCategories,
  getDateRange,
  toAnalyticsBets,
} from "@/lib/utils/analytics";
import { calculatePerformance } from "@/lib/utils/parsers";

import AnalyticsFilters from "./AnalyticsFilters";
import AnalyticsSummaryCards from "./AnalyticsSummaryCards";
import { toggleSelection } from "./toggleSelection";
import BetTypePanel from "./sections/BetTypePanel";
import CategoryProfitPanel, {
  type CategoryChartView,
} from "./sections/CategoryProfitPanel";
import CumulativeProfitPanel from "./sections/CumulativeProfitPanel";
import FilteredProfitPanel from "./sections/FilteredProfitPanel";
import PersonalRecordsPanel from "./sections/PersonalRecordsPanel";
import ProfitCalendarPanel from "./sections/ProfitCalendarPanel";
import SelectionTypeProfitPanel from "./sections/SelectionTypeProfitPanel";
import TipperProfitPanel from "./sections/TipperProfitPanel";
import TypeOdds from "./sections/TypeOdds";

type AnalyticsContentProps = {
  bets: Bet[];
  categories: BetOption[];
  tippers: BetOption[];
};

const SYNC_ID = "analytics-profit";

export default function AnalyticsContent({
  bets,
  categories,
  tippers,
}: AnalyticsContentProps) {
  const [range, setRange] = useState<AnalyticsRange>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [categoryView, setCategoryView] = useState<CategoryChartView>("bar");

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
    color: CHART_COLORS[allCategories.indexOf(category) % CHART_COLORS.length],
  }));

  const activePoint =
    hoverIndex !== null ? seriesData[hoverIndex] : seriesData.at(-1);

  const toggleCategory = (category: string) => {
    setSelected((prev) => {
      return toggleSelection(prev, category, allCategories.length);
    });
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Analytics</h1>

      <AnalyticsFilters
        range={range}
        onRangeChange={setRange}
        allCategories={allCategories}
        selectedCategories={selected}
        onToggleCategory={toggleCategory}
        onClearCategories={() => setSelected([])}
        onReset={() => {
          setRange("all");
          setSelected([]);
        }}
      />

      <AnalyticsSummaryCards
        profit={stats.profit}
        roi={stats.roi}
        winRate={stats.winRate}
        settledCount={stats.totalBets}
      />

      <CumulativeProfitPanel
        seriesData={seriesData}
        activePoint={activePoint}
        periodLabel={
          bounds
            ? `${formatShortDate(bounds.start)} – ${formatShortDate(bounds.end)}`
            : "No settled bets yet"
        }
        categoryLabel={
          selected.length > 0 ? selected.join(" + ") : "All categories"
        }
        syncId={SYNC_ID}
        onHoverIndex={setHoverIndex}
      />

      <CategoryProfitPanel
        seriesData={seriesData}
        categorySeries={categorySeries}
        activePoint={activePoint}
        categoryView={categoryView}
        onCategoryViewChange={setCategoryView}
        syncId={SYNC_ID}
        onHoverIndex={setHoverIndex}
      />

      <FilteredProfitPanel bets={settled} tippers={tippers} />

      <TypeOdds bets={filtered} />

      <BetTypePanel bets={filtered} />

      <div className={panelStyles.panel_grid}>
        <SelectionTypeProfitPanel bets={filtered} />
        <TipperProfitPanel bets={filtered} tippers={tippers} />
      </div>

      <PersonalRecordsPanel bets={filtered} />

      <ProfitCalendarPanel bets={settled} selectedCategories={selected} />

      <p className={styles.footer_note}>
        Each bet counts once. Multi-category bets appear under Mixed.
      </p>
    </div>
  );
}
