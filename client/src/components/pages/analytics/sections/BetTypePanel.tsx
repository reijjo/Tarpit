import panelStyles from "../AnalyticsPanel.module.css";

import { type AnalyticsBet, buildBetTypeStats } from "@/lib/utils/analytics";

import BetTypeChart from "./BetTypeChart";

type BetTypePanelProps = {
  bets: AnalyticsBet[];
};

export default function BetTypePanel({ bets }: BetTypePanelProps) {
  return (
    <section className={panelStyles.panel}>
      <div className={panelStyles.panel_header}>
        <h2 className={panelStyles.panel_title}>Outcomes by bet type</h2>
      </div>
      <p className={panelStyles.subtitle}>
        Outcomes from single-leg bets
      </p>
      <BetTypeChart stats={buildBetTypeStats(bets)} />
    </section>
  );
}
