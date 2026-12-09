"use client";

import styles from "./UserDropdown.module.css";

import type { MouseEvent } from "react";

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

const links1 = [
  {
    to: "/dashboard",
    desc: "dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/analytics",
    desc: "analytics",
    icon: ChartLine,
  },
  { to: "/tips", desc: "betting tips", icon: FishingRod },
];

const links2 = [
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
];

export default function UserDropdown() {
  function closePopover(event: MouseEvent<HTMLAnchorElement>) {
    const popover =
      event.currentTarget.closest<HTMLElement>("[popover='auto']");
    popover?.hidePopover();
  }

  return (
    <div className={styles.dropdown}>
      {links1.map((link) => {
        const Icon = link.icon;

        return (
          <Link
            key={link.to}
            href={link.to}
            className={styles.link_wrapper}
            onClick={closePopover}
          >
            <Icon size={18} aria-hidden="true" className={styles.nav_icon} />
            <p>{link.desc}</p>
          </Link>
        );
      })}
      <hr />

      {links2.map((link) => {
        const Icon = link.icon;

        return (
          <Link
            key={link.to}
            href={link.to}
            className={styles.link_wrapper}
            onClick={closePopover}
          >
            <Icon size={18} aria-hidden="true" className={styles.nav_icon} />
            <p>{link.desc}</p>
          </Link>
        );
      })}

      <hr />

      <button type="button" className={styles.link_wrapper} onClick={signOut}>
        <LogOutIcon size={18} />
        <p>Logout</p>
      </button>
    </div>
  );
}
