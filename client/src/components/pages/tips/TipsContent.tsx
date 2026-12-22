"use client";

import styles from "./TipsList.module.css";

import { Tip } from "@/lib/types/tips";

import TipsSummary from "./TipsSummary";
import TipsTable from "./TipsTable";

type TipsContentProps = {
  tips: Tip[];
};

const getTipEventDate = (tip: Tip): string => {
  return tip.legs.map((leg) => leg.eventDate).sort()[0] ?? "";
};

export default function TipsContent({ tips }: TipsContentProps) {
  const today = new Date().toLocaleDateString("sv-SE");

  const todaysTips: Tip[] = [];
  const previousTips: Tip[] = [];

  for (const tip of tips) {
    const eventDate = getTipEventDate(tip);

    if (eventDate === today) {
      todaysTips.push(tip);
    } else if (eventDate && eventDate < today) {
      previousTips.push(tip);
    }
  }

  return (
    <div className={styles.tips_content}>
      <section className={styles.tips_section}>
        <h2 className={styles.section_title}>Today&apos;s tips</h2>
        <TipsTable
          tips={todaysTips}
          emptyMessage="No tips for today yet."
        />
      </section>

      <section className={styles.tips_section}>
        <h2 className={styles.section_title}>Recap</h2>
        <TipsSummary tips={previousTips} />
      </section>

      <section className={styles.tips_section}>
        <h2 className={styles.section_title}>Previous tips</h2>
        <TipsTable
          tips={previousTips}
          emptyMessage="No previous tips yet."
          showProfit
        />
      </section>
    </div>
  );
}
