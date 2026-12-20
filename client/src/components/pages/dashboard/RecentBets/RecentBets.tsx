import { getRecentBets } from "@/lib/services/dashboard";

import cardStyles from "../DashboardCard.module.css";
import RecentPerformance from "./RecentPerformance";

export default async function RecentBets() {
  const response = await getRecentBets();

  if (!response.success) {
    return (
      <div className={`${cardStyles.card} ${cardStyles.stack}`}>
        <h2 className="h5-style">Recent performance</h2>
        <p className={cardStyles.content}>Could not load recent bets.</p>
      </div>
    );
  }

  return (
    <div className={`${cardStyles.card} ${cardStyles.stack}`}>
      <h2 className="h5-style">Recent bets</h2>
      <RecentPerformance bets={response.data} />
    </div>
  );
}
