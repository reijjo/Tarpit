import styles from "./RecentBets.module.css";

import { getRecentBets } from "@/lib/services/dashboard";

import RecentPerformance from "./RecentPerformance";

export default async function RecentBets() {
  const response = await getRecentBets();

  if (!response.success) {
    return (
      <div className={styles.recent}>
        <h2 className="h5-style">Recent performance</h2>
        <p className={styles.recent_content}>Could not load recent bets.</p>
      </div>
    );
  }

  return (
    <div className={styles.recent}>
      <h2 className="h5-style">Recent bets</h2>
      <RecentPerformance bets={response.data} />
    </div>
  );
}
