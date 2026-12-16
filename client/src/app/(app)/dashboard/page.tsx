import styles from "./page.module.css";

import { redirect } from "next/navigation";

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
          <section className={styles.small_cards}>
            <p>total bets</p>
            <p>return %</p>
            <p>total profit</p>
          </section>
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
