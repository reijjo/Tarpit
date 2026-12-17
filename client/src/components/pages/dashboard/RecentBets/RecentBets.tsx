import styles from "./RecentBets.module.css";

import { getRecentBets } from "@/lib/services/dashboard";
import { delay } from "@/lib/utils/helpers";

import RecentPerformance from "./RecentPerformance";

export default async function RecentBets() {
  await delay(2000);
  const response = await getRecentBets();

  console.log("response", response);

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
