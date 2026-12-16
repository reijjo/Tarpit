import styles from "./page.module.css";

import { redirect } from "next/navigation";

import AddBetForm from "@/components/pages/add-bet/AddBetForm";
import { getCurrentUser } from "@/lib/services/auth";
import { getBetOptions } from "@/lib/services/bets";
import { unwrap } from "@/lib/utils/api";

export default async function AddBet() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const options = unwrap(await getBetOptions());

  return (
    <main className={`${styles.add_bet_page} add_bet_page`}>
      <div className={`${styles.add_bet_content} wrapper`}>
        <section className={styles.add_bet_headers}>
          <h1 className="h3-style">Add a bet</h1>
          <p>
            Garbage in, garbage out. Log it properly and your stats will
            actually tell you something.
          </p>
        </section>
        <AddBetForm username={user.username} options={options} />
      </div>
    </main>
  );
}
