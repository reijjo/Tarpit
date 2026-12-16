import styles from "./page.module.css";

import { Suspense } from "react";

import { redirect } from "next/navigation";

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
            <p>today yesterday last7days last30days</p>
            <p>win/loss/void pie/ring chart</p>
          </section>
          <section className={styles.monthly_latest_cards}>
            <p>Monthly profit barchart</p>
            <p>3Latest bets (stake, finaltype, selections, odds, status)</p>
          </section>
        </div>
      </div>
    </main>
  );
}
