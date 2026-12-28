import styles from "./Loading.module.css";

import Loading from "@/components/ui/fallbacks/loading/Loading";

type FullpageLoadingProps = {
  text?: string;
};

export default function FullpageLoading({ text }: FullpageLoadingProps) {
  return (
    <main className={styles.full}>
      <Loading text={text} />
    </main>
  );
}
