"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// ── Bottom Nav Icons ─────────────────────────────────────────────────────────

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  );
}

function DumbbellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 6.5h11M6.5 6.5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0zm11 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0zM6.5 17.5h11M6.5 17.5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0zm11 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0z"/>
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <circle cx="12" cy="12" r="6"/>
      <circle cx="12" cy="12" r="2"/>
    </svg>
  );
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Today", Icon: HomeIcon },
  { href: "/dashboard/train", label: "Train", Icon: DumbbellIcon },
  { href: "/dashboard/stats", label: "Stats", Icon: ChartIcon },
  { href: "/dashboard/goals", label: "Goals", Icon: TargetIcon },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="dashboard-layout" style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
      {children}

      {/* ── Bottom Navigation ──────────────────────────────────── */}
      <nav className="bottom-nav" role="navigation" aria-label="Main app navigation">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`bottom-nav-item ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
              id={`nav-${label.toLowerCase()}`}
            >
              <Icon />
              <span>{label}</span>
              {isActive && <span className="dot" aria-hidden="true" />}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
