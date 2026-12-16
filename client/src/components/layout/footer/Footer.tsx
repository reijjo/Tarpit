"use client";
import styles from "./Footer.module.css";

import Image from "next/image";
import Link from "next/link";

import Overlay from "@/components/ui/overlay/Overlay";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.footer_content_wrapper}>
        <div className={`${styles.footer_content} wrapper`}>
          <div className={styles.logo}>
            <Image src="/logo.svg" alt="Tärpit logo" width={36} height={36} />
            <h2 className="h3-style">Tärpit</h2>
          </div>
          <div className={styles.links}>
            <div className={styles.footer_links}>
              <h3>Page links</h3>
              <ul>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/tips">Betting Tips</Link>
                </li>
                <li>
                  <Link href="/login">Login</Link>
                </li>
                <li>
                  <Link href="/register">Register</Link>
                </li>
              </ul>
            </div>
            <div className={styles.footer_links}>
              <h3>Other</h3>
              <ul>
                <li>
                  <a
                    href="https://reijjo.github.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Who did this?
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.footer_image}>
        <Overlay bg="linear-gradient(to bottom, var(--primary-xxdark), transparent)" />
        <Image
          src="/images/footer31.png"
          alt="footer image"
          fill
          loading="eager"
        />
        <div className={styles.footer_copy}>
          <p>&copy; {year ?? 2026} Tärpit. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
