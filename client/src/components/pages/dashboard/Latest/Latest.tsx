// import styles from "./Latest.module.css";
import cardStyles from "@/components/pages/dashboard/DashboardCard.module.css";

export default async function Latest() {
  return (
    <div className={cardStyles.card}>
      <h2 className="h5-style">Latest bets</h2>
      3Latest bets (stake, finaltype, odds, profit (pending if pending))
    </div>
  );
}
