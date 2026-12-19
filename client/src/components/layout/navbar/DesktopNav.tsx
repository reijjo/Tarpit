import styles from "./DesktopNav.module.css";

import Image from "next/image";
import Link from "next/link";

import { ChevronDown } from "lucide-react";

import Button from "@/components/ui/button/Button";
import LinkButton from "@/components/ui/button/LinkButton";
import { User } from "@/lib/types/user";

import NavLinks from "./NavLinks";
import UserDropdown from "./UserDropdown";

type DesktopNavProps = {
  user: User | null;
  closeMenu?: () => void;
};

export default function DesktopNav({ user, closeMenu }: DesktopNavProps) {
  return (
    <div className={styles.desktop_nav}>
      <Link href="/" className={styles.nav_logo}>
        <Image src="/logo.svg" alt="Tärpit logo" width={24} height={24} />
        <p>TÄRPIT</p>
      </Link>
      <NavLinks user={user} />
      <div className={`${styles.btn_group} ${styles.nav_links}`}>
        {user ? (
          <>
            <LinkButton
              href="/bets/add"
              size="xs"
              style={{ fontWeight: "600" }}
            >
              Add Bet
            </LinkButton>
            <Button
              className={styles.user_menu_button}
              popoverTarget="user-menu"
              size="xs"
              variant="outline"
            >
              <p>{user.username}</p>
              <ChevronDown size={16} />
            </Button>
            <div popover="auto" id="user-menu" className={styles.user_menu}>
              <UserDropdown />
            </div>
          </>
        ) : (
          <>
            <LinkButton
              href="/login"
              size="sm"
              variant="outline"
              onClick={closeMenu}
            >
              Login
            </LinkButton>
            <LinkButton href="/register" size="sm" onClick={closeMenu}>
              Register
            </LinkButton>
          </>
        )}
      </div>
    </div>
  );
}
