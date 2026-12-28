import styles from "./page.module.css";

import { redirect } from "next/navigation";

import BetCard from "@/components/pages/bets/BetCard/BetCard";
import BetsHeader from "@/components/pages/bets/BetsHeader";
import { getCurrentUser } from "@/lib/services/auth";
import { getBetsPageData } from "@/lib/services/bets";
import { unwrap } from "@/lib/utils/api";
import { calculateProfit, formatStake } from "@/lib/utils/parsers";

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
            .map(([eventDate, bets]) => {
              // const pendingFirst = bets.toSorted(
              //   (a, b) =>
              //     Number(b.status === "pending") -
              //     Number(a.status === "pending"),
              // );

              const profit = bets.reduce(
                (total, bet) =>
                  total +
                  parseFloat(
                    calculateProfit(bet.stake, bet.finalOdds, bet.status),
                  ),
                0,
              );

              const totalStaked = bets.reduce(
                (sum, bet) => sum + Number(bet.stake),
                0,
              );

              return (
                <div className={styles.date_group} key={eventDate}>
                  <div className={styles.event_date}>
                    <p>
                      {eventDate
                        ? eventDate.split("-").reverse().join("/")
                        : ""}
                    </p>
                    <p>Total {formatStake(totalStaked)}</p>
                    <p>
                      {profit > 0 ? "+" : ""}
                      {profit.toFixed(2)}u
                    </p>
                  </div>
                  {bets.map((bet) => (
                    <BetCard
                      key={bet.id}
                      bet={bet}
                      betOptions={betOptions}
                      isBoss={user.role === "boss"}
                    />
                  ))}
                </div>
              );
            })}
        </section>
      )}
    </main>
  );
}
