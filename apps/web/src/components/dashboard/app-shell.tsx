"use client";

import {
  AiAssistantModal,
  OPEN_KINLIGHT_AI_EVENT,
  type AiHousehold,
  type AiRecipient,
} from "@/components/ai/ai-assistant-modal";
import { ConversationPresenceProvider } from "@/components/conversations/conversation-presence-provider";
import { BrandMark } from "@/components/site/brand";
import { DisplayOptions } from "@/components/site/display-options";
import { NotificationCenter } from "@/components/notifications/notification-center";
import { createBrowserApiClient } from "@/lib/api/client";
import { createKinlightClient } from "@getkinlight.com/shared";
import {
  CalendarDays,
  HeartHandshake,
  Home,
  ListChecks,
  LogOut,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Package,
  Settings,
  Menu,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  PREFERENCES_CHANGED_EVENT,
  PREFERENCES_STORAGE_KEY,
} from "@/lib/display-preferences";
import styles from "./app-shell.module.scss";

const SIDEBAR_STORAGE_KEY = "kinlight-sidebar-collapsed";

// The phone tab bar shows the first list; everything else sits under More.
const primaryNavigation = [
  { label: "Home", short: "Home", icon: Home, href: "/dashboard" },
  {
    label: "Calendar",
    short: "Calendar",
    icon: CalendarDays,
    href: "/calendar",
  },
  { label: "Tasks", short: "Tasks", icon: ListChecks, href: "/tasks" },
  {
    label: "Messages",
    short: "Messages",
    icon: MessageCircle,
    href: "/conversations",
  },
];

const moreNavigation = [
  { label: "Care", icon: HeartHandshake, href: "/care" },
  { label: "Family", icon: Users, href: "/family" },
  { label: "Supply list", icon: Package, href: "/supply" },
];

type AppShellProps = {
  children: React.ReactNode;
  userId: string;
  displayName: string;
  email: string;
  conversations: Array<{ id: string; householdId: string }>;
  households: AiHousehold[];
  recipients: AiRecipient[];
};

export function AppShell({
  children,
  userId,
  displayName,
  email,
  conversations,
  households,
  recipients,
}: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [hasReducedMotionPreference, setHasReducedMotionPreference] =
    useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [myTaskCount, setMyTaskCount] = useState(0);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setIsSidebarCollapsed(
        window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true",
      );
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    function openAssistant(event: Event) {
      const detail = (event as CustomEvent<{ prompt?: string }>).detail;
      setAssistantPrompt(detail?.prompt ?? "");
      setIsAssistantOpen(true);
    }
    window.addEventListener(OPEN_KINLIGHT_AI_EVENT, openAssistant);
    return () =>
      window.removeEventListener(OPEN_KINLIGHT_AI_EVENT, openAssistant);
  }, []);

  useEffect(() => {
    let isCurrent = true;

    async function loadMyTaskCount() {
      try {
        const result = await createBrowserApiClient().schedule.getAssignments();
        if (!isCurrent) return;
        setMyTaskCount(
          result.assignments.filter(
            (assignment) => assignment.assignedTo === userId,
          ).length,
        );
      } catch {
        if (isCurrent) setMyTaskCount(0);
      }
    }

    void loadMyTaskCount();
    const supabase = createKinlightClient();
    const channel = supabase
      .channel(`schedule-task-assignments:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "schedule_task_assignments",
        },
        () => void loadMyTaskCount(),
      )
      .subscribe();

    return () => {
      isCurrent = false;
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    function readMotionPreference() {
      const stored = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);

      try {
        setHasReducedMotionPreference(
          Boolean(stored && JSON.parse(stored).reduceMotion),
        );
      } catch {
        setHasReducedMotionPreference(false);
      }
    }

    readMotionPreference();
    window.addEventListener("storage", readMotionPreference);
    window.addEventListener(PREFERENCES_CHANGED_EVENT, readMotionPreference);

    return () => {
      window.removeEventListener("storage", readMotionPreference);
      window.removeEventListener(
        PREFERENCES_CHANGED_EVENT,
        readMotionPreference,
      );
    };
  }, []);

  useEffect(() => {
    if (!isMoreOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMoreOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [isMoreOpen]);

  const shouldReduceMotion = Boolean(
    prefersReducedMotion || hasReducedMotionPreference,
  );

  function toggleSidebar() {
    setIsSidebarCollapsed((isCollapsed) => {
      const nextValue = !isCollapsed;
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(nextValue));
      return nextValue;
    });
  }

  async function signOut() {
    setIsSigningOut(true);
    const supabase = createKinlightClient();
    await supabase.auth.signOut();
    router.replace("/auth/sign-in");
    router.refresh();
  }

  const openAssistantFresh = () => {
    setAssistantPrompt("");
    setIsAssistantOpen(true);
    setIsMoreOpen(false);
  };
  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);
  const moreActive = moreNavigation.some((item) => isActive(item.href));

  return (
    <ConversationPresenceProvider
      userId={userId}
      displayName={displayName}
      conversations={conversations}
    >
      <div
        className={`${styles.viewport} ${isSidebarCollapsed ? styles.collapsed : ""}`}
      >
        <aside className={styles.sidebar} aria-label="Kinlight">
          <div className={styles.sidebarHeader}>
            <Link
              href="/dashboard"
              className={styles.brand}
              aria-label="Kinlight, go to home"
            >
              <BrandMark />
              <span className={styles.brandName}>Kinlight</span>
            </Link>
            <button
              type="button"
              className={styles.iconButton}
              onClick={toggleSidebar}
              aria-expanded={!isSidebarCollapsed}
              aria-label={
                isSidebarCollapsed ? "Show menu labels" : "Hide menu labels"
              }
              title={
                isSidebarCollapsed ? "Show menu labels" : "Hide menu labels"
              }
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen size={20} aria-hidden />
              ) : (
                <PanelLeftClose size={20} aria-hidden />
              )}
            </button>
          </div>

          <nav className={styles.navigation} aria-label="Main">
            <ul>
              {[...primaryNavigation, ...moreNavigation].map(
                ({ label, icon: Icon, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className={styles.navItem}
                      aria-current={isActive(href) ? "page" : undefined}
                      title={isSidebarCollapsed ? label : undefined}
                    >
                      <Icon size={22} aria-hidden />
                      <span className={styles.navText}>{label}</span>
                      {href === "/tasks" && myTaskCount > 0 && (
                        <span className={styles.badge}>
                          {myTaskCount}
                          <span className="visually-hidden">
                            {" "}
                            assigned to you
                          </span>
                        </span>
                      )}
                    </Link>
                  </li>
                ),
              )}
              <li>
                <button
                  type="button"
                  className={styles.navItem}
                  aria-pressed={isAssistantOpen}
                  onClick={openAssistantFresh}
                  title={isSidebarCollapsed ? "Ask Kinlight AI" : undefined}
                >
                  <Sparkles size={22} aria-hidden />
                  <span className={styles.navText}>Ask Kinlight AI</span>
                </button>
              </li>
            </ul>
          </nav>

          <div className={styles.sidebarFooter}>
            <Link
              href="/settings/profile"
              className={styles.navItem}
              aria-current={
                pathname.startsWith("/settings") ? "page" : undefined
              }
              title={isSidebarCollapsed ? "Settings" : undefined}
            >
              <Settings size={22} aria-hidden />
              <span className={styles.navText}>Settings</span>
            </Link>
            <div className={styles.account}>
              <span className={styles.avatar} aria-hidden>
                {initials}
              </span>
              <span className={styles.accountCopy}>
                <strong>{displayName}</strong>
                <small>{email}</small>
              </span>
            </div>
            <button
              type="button"
              className={styles.navItem}
              onClick={signOut}
              disabled={isSigningOut}
              title={isSidebarCollapsed ? "Sign out" : undefined}
            >
              <LogOut size={22} aria-hidden />
              <span className={styles.navText}>
                {isSigningOut ? "Signing out…" : "Sign out"}
              </span>
            </button>
          </div>
        </aside>

        <header className={styles.topBar}>
          <Link
            href="/dashboard"
            className={styles.mobileBrand}
            aria-label="Kinlight, go to home"
          >
            <BrandMark />
            <span>Kinlight</span>
          </Link>
          <div className={styles.topActions}>
            <DisplayOptions />
          </div>
        </header>

        <main id="main" tabIndex={-1} className={styles.content}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              className={styles.page}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.18,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
          <footer className={styles.pageFooter}>
            <Link href="/contact">Get help</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/accessibility">Accessibility</Link>
            <span>&copy; {new Date().getFullYear()} Kinlight</span>
          </footer>
        </main>

        <nav className={styles.tabBar} aria-label="Main">
          <ul>
            {primaryNavigation.map(({ short, icon: Icon, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={styles.tab}
                  aria-current={isActive(href) ? "page" : undefined}
                >
                  <Icon size={24} aria-hidden />
                  <span>{short}</span>
                  {href === "/tasks" && myTaskCount > 0 && (
                    <span className={styles.tabBadge}>
                      {myTaskCount}
                      <span className="visually-hidden"> assigned to you</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                className={styles.tab}
                aria-expanded={isMoreOpen}
                aria-controls="more-menu"
                data-active={moreActive || undefined}
                onClick={() => setIsMoreOpen((open) => !open)}
              >
                <Menu size={24} aria-hidden />
                <span>More</span>
              </button>
            </li>
          </ul>
        </nav>

        {isMoreOpen && (
          <div
            className={styles.sheetBackdrop}
            onClick={() => setIsMoreOpen(false)}
          >
            <div
              id="more-menu"
              className={styles.sheet}
              role="dialog"
              aria-modal="true"
              aria-label="More"
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.sheetHeader}>
                <h2>More</h2>
                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={() => setIsMoreOpen(false)}
                  aria-label="Close"
                  autoFocus
                >
                  <X size={24} aria-hidden />
                </button>
              </div>
              <ul className={styles.sheetList}>
                {moreNavigation.map(({ label, icon: Icon, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className={styles.sheetItem}
                      aria-current={isActive(href) ? "page" : undefined}
                      onClick={() => setIsMoreOpen(false)}
                    >
                      <Icon size={24} aria-hidden />
                      {label}
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    className={styles.sheetItem}
                    onClick={openAssistantFresh}
                  >
                    <Sparkles size={24} aria-hidden />
                    Ask Kinlight AI
                  </button>
                </li>
                <li>
                  <Link
                    href="/settings/profile"
                    className={styles.sheetItem}
                    aria-current={
                      pathname.startsWith("/settings") ? "page" : undefined
                    }
                    onClick={() => setIsMoreOpen(false)}
                  >
                    <Settings size={24} aria-hidden />
                    Settings
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    className={styles.sheetItem}
                    onClick={signOut}
                    disabled={isSigningOut}
                  >
                    <LogOut size={24} aria-hidden />
                    {isSigningOut ? "Signing out…" : "Sign out"}
                  </button>
                </li>
              </ul>
              <p className={styles.sheetAccount}>
                Signed in as <strong>{displayName}</strong>
                <br />
                {email}
              </p>
            </div>
          </div>
        )}

        <NotificationCenter userId={userId} />
        {isAssistantOpen && (
          <AiAssistantModal
            households={households}
            recipients={recipients}
            initialPrompt={assistantPrompt}
            onClose={() => setIsAssistantOpen(false)}
          />
        )}
      </div>
    </ConversationPresenceProvider>
  );
}
