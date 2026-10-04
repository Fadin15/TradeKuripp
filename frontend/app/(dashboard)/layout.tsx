"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect
          x="3"
          y="3"
          width="7"
          height="7"
          rx="1"
        />
        <rect
          x="14"
          y="3"
          width="7"
          height="7"
          rx="1"
        />
        <rect
          x="3"
          y="14"
          width="7"
          height="7"
          rx="1"
        />
        <rect
          x="14"
          y="14"
          width="7"
          height="7"
          rx="1"
        />
      </svg>
    ),
  },
  {
    name: "Trades",
    href: "/trades",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="m7 15 4-4 3 2 5-6" />
      </svg>
    ),
  },
  {
    name: "Accounts",
    href: "/accounts",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect
          x="3"
          y="5"
          width="18"
          height="14"
          rx="2"
        />
        <path d="M3 10h18" />
        <path d="M7 15h4" />
      </svg>
    ),
  },
  {
    name: "Journal",
    href: "/journal",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M8 8h8" />
        <path d="M8 12h8" />
        <path d="M8 16h5" />
      </svg>
    ),
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="M7 16v-4" />
        <path d="M11 16V8" />
        <path d="M15 16v-6" />
        <path d="M19 16V6" />
      </svg>
    ),
  },
];

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [userMenuOpen, setUserMenuOpen] =
    useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleEscape(
      event: KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        setUserMenuOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleEscape,
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleEscape,
      );
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* =================================================
          TOP BAR
          ================================================= */}

      <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex h-full items-center justify-between px-4">
          {/* Brand */}

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={
                sidebarOpen
                  ? "Close navigation"
                  : "Open navigation"
              }
              onClick={() =>
                setSidebarOpen(
                  (current) => !current,
                )
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition hover:bg-surface-elevated hover:text-foreground"
            >
              {sidebarOpen ? (
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              ) : (
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 6h16" />
                  <path d="M4 12h16" />
                  <path d="M4 18h16" />
                </svg>
              )}
            </button>

            <Link
              href="/dashboard"
              className="flex items-center gap-2.5"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm">
                ☕
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold leading-none">
                  TradeKuripp
                </p>

                <p className="mt-1 text-[10px] text-muted-foreground">
                  Trading Journal
                </p>
              </div>
            </Link>
          </div>

          {/* User */}

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setUserMenuOpen(
                  (current) => !current,
                )
              }
              className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-foreground transition hover:bg-primary-light"
            >
              FA
            </button>

            {userMenuOpen ? (
              <div className="absolute right-0 top-11 w-48 overflow-hidden rounded-xl border border-border bg-surface shadow-2xl">
                <div className="border-b border-border px-4 py-3">
                  <p className="text-sm font-medium">
                    Fadin
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Trading account
                  </p>
                </div>

                <button
                  type="button"
                  className="w-full px-4 py-3 text-left text-sm text-muted transition hover:bg-surface-elevated hover:text-foreground"
                  onClick={() =>
                    setUserMenuOpen(false)
                  }
                >
                  Settings
                </button>

                <button
                  type="button"
                  className="w-full px-4 py-3 text-left text-sm text-loss transition hover:bg-loss/10"
                  onClick={() =>
                    setUserMenuOpen(false)
                  }
                >
                  Sign out
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* =================================================
          OVERLAY
          ================================================= */}

      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() =>
            setSidebarOpen(false)
          }
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
        />
      ) : null}

      {/* =================================================
          SIDEBAR
          ================================================= */}

      <aside
        className={`fixed bottom-0 left-0 top-14 z-50 w-64 border-r border-border bg-surface transition-transform duration-200 ease-out ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Navigation */}

          <nav className="flex-1 space-y-1 p-3">
            <p className="mb-3 px-3 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Workspace
            </p>

            {navigation.map((item) => {
              const active =
                pathname === item.href ||
                pathname.startsWith(
                  `${item.href}/`,
                );

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() =>
                    setSidebarOpen(false)
                  }
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-primary/15 text-primary-light"
                      : "text-muted hover:bg-surface-elevated hover:text-foreground"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center">
                    <span className="h-5 w-5">
                      {item.icon}
                    </span>
                  </span>

                  {item.name}

                  {active ? (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary-light" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Bottom */}

          <div className="border-t border-border p-3">
            <div className="rounded-xl border border-border bg-surface-elevated p-3">
              <p className="text-xs font-medium text-foreground">
                TradeKuripp
              </p>

              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Build better trading habits with
                data-driven journaling.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* =================================================
          MAIN
          ================================================= */}

      <main className="min-h-screen pt-14">
        <div className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}