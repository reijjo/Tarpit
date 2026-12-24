import styles from "../AnalyticsPanel.module.css";

import CumulativeAreaChart from "@/components/charts/CumulativeAreaChart";
import {
  type AnalyticsChartPoint,
  formatShortDate,
  formatUnits,
} from "@/lib/utils/analytics";

type CumulativeProfitPanelProps = {
  seriesData: AnalyticsChartPoint[];
  activePoint?: AnalyticsChartPoint;
  periodLabel: string;
  categoryLabel: string;
  syncId: string;
  onHoverIndex: (index: number | null) => void;
};

export default function CumulativeProfitPanel({
  seriesData,
  activePoint,
  periodLabel,
  categoryLabel,
  syncId,
  onHoverIndex,
}: CumulativeProfitPanelProps) {
  return (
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
        syncId={syncId}
        emptyMessage="No settled bets in this range."
        xTickFormatter={formatShortDate}
        valueFormatter={formatUnits}
        onHoverIndex={onHoverIndex}
      />
    </section>
  );
}
