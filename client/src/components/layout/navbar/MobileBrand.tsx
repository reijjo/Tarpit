import styles from "./MobileBrand.module.css";

import Image from "next/image";
import Link from "next/link";

export default function MobileBrand() {
  return (
    <Link href="/" className={styles.mobile_brand} aria-label="Tärpit home">
      <Image src="/logo.svg" alt="" width={44} height={44} />
      <span>TÄRPIT</span>
    </Link>
  );
}
