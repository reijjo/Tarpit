import chartStyles from "@/components/charts/charts.module.css";
import sharedStyles from "../AnalyticsContent.module.css";
import styles from "../AnalyticsPanel.module.css";

import DivergingBarChart, {
  type DivergingBarItem,
} from "@/components/charts/DivergingBarChart";
import MultiLineChart, {
  type ChartSeries,
} from "@/components/charts/MultiLineChart";
import {
  type AnalyticsChartPoint,
  formatShortDate,
  formatUnits,
} from "@/lib/utils/analytics";

export type CategoryChartView = "line" | "bar";

type CategoryProfitPanelProps = {
  seriesData: AnalyticsChartPoint[];
  categorySeries: ChartSeries[];
  activePoint?: AnalyticsChartPoint;
  categoryView: CategoryChartView;
  onCategoryViewChange: (view: CategoryChartView) => void;
  syncId: string;
  onHoverIndex: (index: number | null) => void;
};

export default function CategoryProfitPanel({
  seriesData,
  categorySeries,
  activePoint,
  categoryView,
  onCategoryViewChange,
  syncId,
  onHoverIndex,
}: CategoryProfitPanelProps) {
  const categoryBarData: DivergingBarItem[] = activePoint
    ? categorySeries.map((item) => ({
        label: item.label,
        value: Number(activePoint[item.key] ?? 0),
      }))
    : [];

  return (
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
              className={sharedStyles.chip}
              aria-pressed={categoryView === "line"}
              onClick={() => onCategoryViewChange("line")}
            >
              Line
            </button>
            <button
              type="button"
              className={sharedStyles.chip}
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
            syncId={syncId}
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
  );
}
