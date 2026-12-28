import styles from "./loading.module.css";

import Loading from "@/components/ui/fallbacks/loading/Loading";

export default function AppLoading() {
  return (
    <main className={styles.page}>
      <Loading />
    </main>
  );
}
