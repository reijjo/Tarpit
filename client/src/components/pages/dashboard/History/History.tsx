import styles from "./History.module.css";

import { getRecentBets } from "@/lib/services/dashboard";

import HistoryContent from "./HistoryContent";

export default async function History() {
  const response = await getRecentBets();

  if (!response.success) {
    return (
      <div className={styles.history}>
        <h2 className="h5-style">90-day profit history</h2>
        <p className={styles.history_content}>Could not history.</p>
      </div>
    );
  }

  return <HistoryContent bets={response.data} />;
}
