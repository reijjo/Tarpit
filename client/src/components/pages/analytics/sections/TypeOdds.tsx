import chartStyles from "@/components/charts/charts.module.css";
import panelStyles from "../AnalyticsPanel.module.css";
import styles from "./TypeOdds.module.css";

import DivergingBarChart from "@/components/charts/DivergingBarChart";
import VerticalBarChart from "@/components/charts/VerticalBarChart";
import {
  type AnalyticsBet,
  type OddsRangeStat,
  buildBetTypeProfit,
  buildOddsRangeProfit,
  formatUnits,
} from "@/lib/utils/analytics";

type TypeOddsProps = {
  bets: AnalyticsBet[];
};

type OddsChartItem = OddsRangeStat & {
  value: number;
};

const formatPercent = (value: number | null): string => {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
};

const formatWinRate = (value: number | null): string => {
  if (value === null) return "—";
  return `${value.toFixed(1)}%`;
};

function OddsTooltip({ item }: { item: OddsChartItem }) {
  return (
    <>
      <div className={chartStyles.tooltip_label}>{item.label}</div>
      <div className={chartStyles.tooltip_row}>
        <span>Bets</span>
        <span>{item.bets}</span>
      </div>
      <div className={chartStyles.tooltip_row}>
        <span>Win rate</span>
        <span>{formatWinRate(item.winRate)}</span>
      </div>
      <div className={chartStyles.tooltip_row}>
        <span>Profit</span>
        <span>{formatUnits(item.profit)}</span>
      </div>
      <div className={chartStyles.tooltip_row}>
        <span>ROI</span>
        <span>{formatPercent(item.roi)}</span>
      </div>
    </>
  );
}

export default function TypeOdds({ bets }: TypeOddsProps) {
  const betTypeData = buildBetTypeProfit(bets);
  const oddsRangeData: OddsChartItem[] = buildOddsRangeProfit(bets).map(
    (item) => ({
      ...item,
      value: item.profit,
    }),
  );
  const hasOddsData = oddsRangeData.some((item) => item.bets > 0);

  return (
    <div className={styles.cards}>
      <section className={panelStyles.panel}>
        <div className={panelStyles.panel_header}>
          <h2 className={panelStyles.panel_title}>Profit by bet type</h2>
        </div>
        <p className={panelStyles.subtitle}>
          Net profit grouped by final bet type
        </p>

        <DivergingBarChart
          data={betTypeData}
          emptyMessage="No settled bets in this range."
          valueFormatter={formatUnits}
        />
      </section>

      <section className={panelStyles.panel}>
        <div className={panelStyles.panel_header}>
          <h2 className={panelStyles.panel_title}>Profit by odds range</h2>
        </div>
        <p className={panelStyles.subtitle}>
          Net profit across decimal odds buckets
        </p>

        <VerticalBarChart
          data={hasOddsData ? oddsRangeData : []}
          emptyMessage="No settled bets in this range."
          valueFormatter={formatUnits}
          renderTooltip={(item) => <OddsTooltip item={item} />}
        />
      </section>
    </div>
  );
}
