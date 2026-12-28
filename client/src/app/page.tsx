import styles from "./page.module.css";

import { redirect } from "next/navigation";

import Hero from "@/components/pages/home/Hero";
import { getCurrentUser } from "@/lib/services/auth";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className={`homepage ${styles.page}`}>
      <Hero />
    </main>
  );
}
