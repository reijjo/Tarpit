import panelStyles from "../AnalyticsPanel.module.css";
import chartStyles from "@/components/charts/charts.module.css";
import styles from "./TipperProfitPanel.module.css";

import VerticalBarChart from "@/components/charts/VerticalBarChart";
import type { BetOption } from "@/lib/types/bets";
import {
  type AnalyticsBet,
  buildTipperProfit,
  formatUnits,
} from "@/lib/utils/analytics";

export default function TipperProfitPanel({
  bets,
  tippers,
}: {
  bets: AnalyticsBet[];
  tippers: BetOption[];
}) {
  const data = buildTipperProfit(bets, tippers);

  return (
    <section className={panelStyles.panel}>
      <div className={panelStyles.panel_header}>
        <h2 className={panelStyles.panel_title}>Profit by tipper</h2>
      </div>
      <p className={panelStyles.subtitle}>Net profit grouped by tipper</p>
      <div className={styles.chart_area}>
        <VerticalBarChart
          data={data}
          emptyMessage="No settled bets in this range."
          valueFormatter={formatUnits}
          renderTooltip={(item) => (
            <>
              <div className={chartStyles.tooltip_label}>{item.label}</div>
              <div className={chartStyles.tooltip_row}>
                <span>Bets</span>
                <span>{item.bets}</span>
              </div>
              <div className={chartStyles.tooltip_row}>
                <span>Profit</span>
                <span>{formatUnits(item.value)}</span>
              </div>
            </>
          )}
        />
      </div>
    </section>
  );
}
