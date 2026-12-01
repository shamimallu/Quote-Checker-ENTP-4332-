"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountMenu from "@/components/AccountMenu";
import GeminiButton from "@/components/GeminiButton";
import SectionIcon from "@/components/SectionIcon";
import { sections } from "@/lib/sections";

const homeIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-5 w-5 shrink-0"
  >
    <path d="M3 11.5 12 4l9 7.5" />
    <path d="M5 10v10h14V10" />
  </svg>
);

const jobsIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-5 w-5 shrink-0"
  >
    <path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2-.5-.5-2z" />
  </svg>
);

const planIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-5 w-5 shrink-0"
  >
    <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />
  </svg>
);

const links = [
  { title: "Home", href: "/", icon: homeIcon },
  { title: "Jobs", href: "/jobs", icon: jobsIcon },
  ...sections.map((s) => ({
    title: s.title,
    href: s.href,
    icon: <SectionIcon name={s.icon} className="h-5 w-5 shrink-0" />,
  })),
  { title: "Plans", href: "/subscribe", icon: planIcon },
];

// The home page and Quote Checker add their own Ask Gemini button (the Quote
// Checker's also sends the quotes on screen). Unsubscribe is a one-click page
// opened from an email, so it stays plain. Every other page gets it from here.
const pagesWithoutSharedGemini = ["/", "/quote-checker", "/unsubscribe"];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const COLLAPSED_KEY = "homi-sidebar-collapsed";
const collapsedListeners = new Set<() => void>();

function subscribeCollapsed(listener: () => void) {
  collapsedListeners.add(listener);
  return () => {
    collapsedListeners.delete(listener);
  };
}

function getCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

// Sidebar on wide screens, a menu button on phones. Hidden on the sign-in pages.
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Desktop only: shrink the sidebar to an icon rail. Remembered in this browser.
  const collapsed = useSyncExternalStore(subscribeCollapsed, getCollapsed, () => false);

  function toggleCollapsed() {
    try {
      localStorage.setItem(COLLAPSED_KEY, collapsed ? "0" : "1");
    } catch {
      // storage blocked: the toggle just won't stick
    }
    collapsedListeners.forEach((l) => l());
  }

  if (pathname === "/login" || pathname.startsWith("/auth")) {
    return <>{children}</>;
  }

  // `rail` is true only for the desktop sidebar when collapsed; the phone menu is always full.
  const renderSidebar = (rail: boolean) => (
    <div className={`flex h-full flex-col gap-8 ${rail ? "p-3" : "p-5"}`}>
      <div className={`flex items-center ${rail ? "justify-center" : "justify-between"}`}>
        {!rail && (
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="font-serif text-4xl font-medium tracking-tight text-beige"
          >
            homi
          </Link>
        )}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded-lg p-2 text-sand transition-colors hover:bg-cocoa/20 hover:text-beige md:block"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-5 w-5"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M9 4v16" />
            <path d={collapsed ? "m14 9 3 3-3 3" : "m17 9-3 3 3 3"} />
          </svg>
        </button>
      </div>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              aria-label={rail ? link.title : undefined}
              title={rail ? link.title : undefined}
              className={`flex items-center gap-3 rounded-xl py-2.5 text-sm transition-colors ${
                rail ? "justify-center px-0" : "px-3"
              } ${
                active
                  ? "bg-cocoa/40 font-medium text-caramel"
                  : "text-sand hover:bg-cocoa/20 hover:text-beige"
              }`}
            >
              {link.icon}
              {!rail && link.title}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-full flex-1">
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-walnut bg-bark transition-[width] duration-200 md:block ${
          collapsed ? "w-[4.5rem]" : "w-60"
        }`}
      >
        {renderSidebar(collapsed)}
      </aside>

      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-walnut bg-bark px-4 py-3 md:hidden">
        <Link href="/" className="font-serif text-2xl text-beige">
          homi
        </Link>
        <div className="flex items-center gap-3">
          <AccountMenu compact />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="rounded-full border border-walnut px-3 py-1.5 text-sm text-beige"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-30 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-walnut bg-bark pt-14">
            {renderSidebar(false)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col pt-14 md:pt-0">
        {/* Desktop: the greeting sits in the top right; on phones it's in the bar above. */}
        <header className="hidden justify-end px-6 pt-4 md:flex">
          <AccountMenu />
        </header>
        {children}
      </div>
      {!pagesWithoutSharedGemini.includes(pathname) && <GeminiButton />}
    </div>
  );
}
