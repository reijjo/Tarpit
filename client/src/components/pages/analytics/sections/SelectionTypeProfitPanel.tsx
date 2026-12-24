import panelStyles from "../AnalyticsPanel.module.css";
import chartStyles from "@/components/charts/charts.module.css";

import DivergingBarChart from "@/components/charts/DivergingBarChart";
import type { BetType } from "@/lib/types/bets";
import { type AnalyticsBet, formatUnits } from "@/lib/utils/analytics";
import { BET_TYPE_LABELS } from "@/lib/utils/bet-options";

type SelectionTypeProfit = {
  label: string;
  value: number;
  bets: number;
};

export default function SelectionTypeProfitPanel({
  bets,
}: {
  bets: AnalyticsBet[];
}) {
  const totals = new Map<BetType, { profit: number; bets: number }>();

  for (const bet of bets) {
    if (bet.legs.length !== 1) continue;
    const type = bet.legs[0].betType;
    const current = totals.get(type) ?? { profit: 0, bets: 0 };
    current.profit += bet.profit;
    current.bets += 1;
    totals.set(type, current);
  }

  const data: SelectionTypeProfit[] = [...totals.entries()].map(
    ([type, total]) => ({
      label: type === "btts" ? "Btts" : BET_TYPE_LABELS[type],
      value: Number(total.profit.toFixed(2)),
      bets: total.bets,
    }),
  );

  return (
    <section className={panelStyles.panel}>
      <div className={panelStyles.panel_header}>
        <h2 className={panelStyles.panel_title}>Profit by selection type</h2>
      </div>
      <p className={panelStyles.subtitle}>Net profit from single-leg bets</p>
      <DivergingBarChart
        data={data}
        emptyMessage="No settled single-leg bets in this range."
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
    </section>
  );
}
