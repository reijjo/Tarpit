import { redirect } from "next/navigation";

import AnalyticsContent from "@/components/pages/analytics/AnalyticsContent";
import { getCurrentUser } from "@/lib/services/auth";
import { getBetsPageData } from "@/lib/services/bets";

export default async function Analytics() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { bets, options } = await getBetsPageData();

  if (!bets.success || !options.success) {
    return (
      <main className="wrapper">
        <h1>Analytics</h1>
        <p>Oooops, error happened. Please reload the page.</p>
      </main>
    );
  }

  return (
    <main className="wrapper">
      <AnalyticsContent
        bets={bets.data}
        categories={options.data.categories}
        tippers={options.data.tippers}
      />
    </main>
  );
}
