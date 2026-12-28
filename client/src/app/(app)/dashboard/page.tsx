import styles from "./page.module.css";

import { Suspense } from "react";

import { redirect } from "next/navigation";

import History from "@/components/pages/dashboard/History/History";
import Latest from "@/components/pages/dashboard/Latest/Latest";
import RecentBets from "@/components/pages/dashboard/RecentBets/RecentBets";
import SummaryCards from "@/components/pages/dashboard/SummaryCards";
import WinCard from "@/components/pages/dashboard/WinCard/WinCard";
import Loading from "@/components/ui/fallbacks/loading/Loading";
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

          <section className={styles.summary_history_cards}>
            <Suspense fallback={<Loading text="Loading recent bets..." />}>
              <RecentBets />
            </Suspense>

            <Suspense fallback={<Loading text="Loading bets history..." />}>
              <History />
            </Suspense>
          </section>

          <section className={styles.win_latest_cards}>
            <Suspense fallback={<Loading text="Loading pizzachart..." />}>
              <WinCard />
            </Suspense>

            <Suspense fallback={<Loading text="Loading latest bets..." />}>
              <Latest />
            </Suspense>
          </section>
        </div>
      </div>
    </main>
  );
}
