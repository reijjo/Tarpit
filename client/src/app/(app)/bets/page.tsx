import styles from "./page.module.css";

import { redirect } from "next/navigation";

import BetCard from "@/components/bets/BetCard/BetCard";
import BetsHeader from "@/components/bets/BetsHeader";
import { getCurrentUser } from "@/lib/services/auth";
import { getBetsPageData } from "@/lib/services/bets";
import { unwrap } from "@/lib/utils/api";

export default async function Bets() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { bets, options } = await getBetsPageData();
  const betList = unwrap(bets);
  const betOptions = unwrap(options);
  const betsByEventDate = new Map<string, NonNullable<typeof betList>>();

  for (const bet of betList ?? []) {
    const eventDate = bet.legs.map((leg) => leg.eventDate).sort()[0] ?? "";
    const datedBets = betsByEventDate.get(eventDate) ?? [];
    datedBets.push(bet);
    betsByEventDate.set(eventDate, datedBets);
  }

  return (
    <main className={`${styles.bets_page} wrapper`}>
      <BetsHeader />
      {betList && betList.length === 0 ? (
        <p className={styles.no_bets}>No bets yet. Add a bet to get started.</p>
      ) : (
        <section className={styles.bets_list}>
          {[...betsByEventDate.entries()]
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([eventDate, bets]) => (
              <div className={styles.date_group} key={eventDate}>
                <p className={styles.event_date}>
                  {eventDate ? eventDate.split("-").reverse().join("/") : ""}
                </p>
                {bets.map((bet) => (
                  <BetCard key={bet.id} bet={bet} betOptions={betOptions} />
                ))}
              </div>
            ))}
        </section>
      )}
    </main>
  );
}
