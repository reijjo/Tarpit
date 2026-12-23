import styles from "./loading.module.css";

import Loading from "@/components/ui/loading/Loading";

export default function AppLoading() {
  return (
    <main className={styles.page}>
      <Loading text="Loading different charts etc..." />
    </main>
  );
}
