import Link from "next/link";

import styles from "./site-header.module.scss";

export function BrandMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={styles.logo}
      aria-hidden
      focusable="false"
    >
      <path
        d="M16 2.5c1 6.5 7 12.5 13.5 13.5C23 17 17 23 16 29.5 15 23 9 17 2.5 16 9 15 15 9 16 2.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className={styles.brand}>
      <BrandMark />
      Kinlight
    </Link>
  );
}
