import styles from "./TipsList.module.css";

import { getTips } from "@/lib/services/tips";

import TipsContent from "./TipsContent";

export default async function TipsList() {
  const response = await getTips();

  if (!response.success) {
    return (
      <div className={styles.picks_wrapper}>
        Failed to load tips. Please reload the page.
      </div>
    );
  }

  return (
    <div className={styles.picks_wrapper}>
      <TipsContent tips={response.data} />
    </div>
  );
}
