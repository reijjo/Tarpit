import styles from "./UserDropdown.module.css";

import Link from "next/link";

import {
  ChartLine,
  FishingRod,
  LayoutDashboard,
  List,
  LogOutIcon,
  Plus,
} from "lucide-react";

import { signOut } from "@/lib/actions/auth";

const links = [
  {
    to: "/dashboard",
    desc: "dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/bets",
    desc: "bets",
    icon: List,
  },
  {
    to: "/bets/add",
    desc: "add bet",
    icon: Plus,
  },
  {
    to: "/analytics",
    desc: "analytics",
    icon: ChartLine,
  },
  { to: "/tips", desc: "betting tips", icon: FishingRod },
];

export default function UserDropdown() {
  return (
    <div className={styles.dropdown}>
      {links.map((link) => {
        const Icon = link.icon;

        return (
          <Link key={link.to} href={link.to} className={styles.link_wrapper}>
            <Icon size={18} aria-hidden="true" className={styles.nav_icon} />
            <p>{link.desc}</p>
          </Link>
        );
      })}
      <button type="button" className={styles.link_wrapper} onClick={signOut}>
        <LogOutIcon size={18} />
        <p>Logout</p>
      </button>
    </div>
  );
}
