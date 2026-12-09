"use client";

import {
  BellRing,
  CreditCard,
  House,
  LockKeyhole,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./settings.module.scss";

const settingsRoutes = [
  {
    href: "/settings/profile",
    label: "Profile",
    description: "Name and identity",
    icon: UserRound,
  },
  {
    href: "/settings/security",
    label: "Security",
    description: "Email and password",
    icon: LockKeyhole,
  },
  {
    href: "/settings/household",
    label: "Household",
    description: "Membership and access",
    icon: House,
  },
  {
    href: "/settings/billing",
    label: "Plan and billing",
    description: "Free or Family Plus",
    icon: CreditCard,
  },
  {
    href: "/settings/preferences",
    label: "Preferences",
    description: "Display and reminders",
    icon: BellRing,
  },
];

export function SettingsNavigation() {
  const pathname = usePathname();

  return (
    <nav className={styles.settingsNav} aria-label="Settings sections">
      <ul>
        {settingsRoutes.map(({ href, label, description, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className={`${styles.settingsNavItem} ${pathname === href ? styles.settingsNavItemActive : ""}`}
              aria-current={pathname === href ? "page" : undefined}
            >
              <Icon size={22} aria-hidden />
              <span>
                <strong>{label}</strong>
                <small>{description}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
