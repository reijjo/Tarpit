import cardStyles from "../DashboardCard.module.css";

import { getSummary } from "@/lib/services/dashboard";

import WinChart from "./WinChart";

export default async function WinCard() {
  const response = await getSummary();

  if (!response.success) {
    return (
      <section className={`${cardStyles.card} ${cardStyles.stack}`}>
        <h2 className="h5-style">Bet results</h2>
        <p>Could not load dashboard summary.</p>
      </section>
    );
  }

  const { won, lost, push } = response.data;

  return (
    <section className={`${cardStyles.card} ${cardStyles.stack}`}>
      <h2 className="h5-style">Bet results</h2>
      <WinChart won={won} lost={lost} push={push} />
    </section>
  );
}
