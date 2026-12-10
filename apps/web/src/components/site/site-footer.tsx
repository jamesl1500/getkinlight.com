import Link from "next/link";

import { audiences } from "@/content/audiences";
import { SUPPORT_EMAIL } from "@/lib/site";
import { Brand } from "./brand";
import { PrivacyChoicesButton } from "./consent-banner";
import styles from "./site-footer.module.scss";

const columns = [
  {
    title: "Kinlight",
    links: [
      { href: "/features", label: "Features" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/pricing", label: "Pricing" },
      { href: "/about", label: "About us" },
    ],
  },
  {
    title: "Who it helps",
    links: audiences.map((audience) => ({
      href: `/for/${audience.slug}`,
      label: audience.navLabel,
    })),
  },
  {
    title: "Help",
    links: [
      { href: "/guides/care-handoff-checklist", label: "Free care checklist" },
      { href: "/faq", label: "Common questions" },
      { href: "/accessibility", label: "Accessibility" },
      { href: "/contact", label: "Contact us" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.intro}>
            <Brand />
            <p>
              A calm, shared place for the people looking after someone they
              love.
            </p>
            <p>
              Email us at{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className={styles.heading}>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={styles.link}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className={styles.bottom}>
          <p>
            &copy; {new Date().getFullYear()} Kinlight - Created by{" "}
            <Link href="https://www.foundryframe.com" className={styles.link}>
              Foundry Frame
            </Link>
          </p>
          <ul>
            <li>
              <Link href="/privacy" className={styles.link}>
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className={styles.link}>
                Terms
              </Link>
            </li>
            <li>
              <Link href="/cookies" className={styles.link}>
                Cookies
              </Link>
            </li>
            <li>
              <PrivacyChoicesButton className={styles.linkButton} />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
