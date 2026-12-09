"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Brand } from "./brand";
import { DisplayOptions } from "./display-options";
import styles from "./site-header.module.scss";

const links = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "Questions" },
  { href: "/contact", label: "Help" },
];

export function SiteHeader() {
  const pathname = usePathname();
  // Remember which page the menu was opened on, so navigating closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenedOn(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const navLinks = links.map((link) => (
    <li key={link.href}>
      <Link
        href={link.href}
        className={styles.link}
        aria-current={pathname === link.href ? "page" : undefined}
      >
        {link.label}
      </Link>
    </li>
  ));

  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <Brand />
        <nav className={styles.desktopNav} aria-label="Main">
          <ul>{navLinks}</ul>
        </nav>
        <div className={styles.actions}>
          <DisplayOptions />
          <Link href="/auth/sign-in" className={styles.signIn}>
            Sign in
          </Link>
          <Link href="/auth/sign-up" className={styles.signUp}>
            Start free
          </Link>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpenedOn(open ? null : pathname)}
          >
            {open ? (
              <X size={22} aria-hidden />
            ) : (
              <Menu size={22} aria-hidden />
            )}
            Menu
          </button>
        </div>
      </div>
      <nav
        id="site-menu"
        className={styles.menu}
        aria-label="Main menu"
        hidden={!open}
      >
        <ul>
          {navLinks}
          <li>
            <Link href="/auth/sign-in" className={styles.link}>
              Sign in
            </Link>
          </li>
          <li>
            <Link href="/auth/sign-up" className={styles.menuSignUp}>
              Start free
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
