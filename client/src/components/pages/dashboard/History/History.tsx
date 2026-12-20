import { getRecentBets } from "@/lib/services/dashboard";

import cardStyles from "../DashboardCard.module.css";
import HistoryContent from "./HistoryContent";

export default async function History() {
  const response = await getRecentBets();

  if (!response.success) {
    return (
      <div className={`${cardStyles.card} ${cardStyles.stack}`}>
        <h2 className="h5-style">90-day profit history</h2>
        <p className={cardStyles.content}>Could not load history.</p>
      </div>
    );
  }

  return <HistoryContent bets={response.data} />;
}
