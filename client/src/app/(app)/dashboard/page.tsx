import styles from "./page.module.css";

import { Suspense } from "react";

import { redirect } from "next/navigation";

import RecentBets from "@/components/pages/dashboard/RecentBets/RecentBets";
import SummaryCards from "@/components/pages/dashboard/SummaryCards";
import Loading from "@/components/ui/loading/Loading";
import { getCurrentUser } from "@/lib/services/auth";

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <main className={`${styles.dashboard} wrapper`}>
      <div className={styles.dashboard_content}>
        <h1>DASHBOARD</h1>
        <div className={styles.dashboard_cards}>
          <Suspense fallback={<Loading text="Loading summary..." />}>
            <SummaryCards />
          </Suspense>

          <section className={styles.summary_win_cards}>
            {/* <div className={styles.recent_summary_wrapper}> */}
            <Suspense fallback={<Loading text="Loading recent bets..." />}>
              <RecentBets />
            </Suspense>
            {/* </div> */}
            <div className={styles.pizza_wrapper}>
              <h2 className="h5-style">Win %</h2>
            </div>
          </section>
          <section className={styles.monthly_latest_cards}>
            <div className={styles.monthly_wrapper}>
              <h2 className="h5-style">Monthly results</h2>
            </div>
            <div className={styles.latest_wrapper}>
              <h2 className="h5-style">Latest bets</h2>
              3Latest bets (stake, finaltype, odds, profit (pending if pending))
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
