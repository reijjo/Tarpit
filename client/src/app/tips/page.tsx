import styles from "./page.module.css";

import { Suspense } from "react";

import TipsList from "@/components/pages/tips/TipsList";
import Loading from "@/components/ui/fallbacks/loading/Loading";

export default async function Tips() {
  return (
    <main className={`wrapper`}>
      <section className={styles.picks}>
        <div className={styles.picks_headers}>
          <h1>Tips for you</h1>
          <p>(unit scale 1-3u)</p>
        </div>
        <Suspense fallback={<Loading text="Loading tips..." />}>
          <TipsList />
        </Suspense>
      </section>
    </main>
  );
}
