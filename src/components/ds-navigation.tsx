"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import { LayoutGrid, LogOut } from "lucide-react";

type Props = {
  user: {
    id: string;
    email: string;
    fullName?: string | null;
    picture?: string | null;
  };
};

const Navigation = ({ user }: Props) => {
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);

  const displayName = user?.fullName?.trim() || user?.email || "Account";
  const initials =
    displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "?";

  const isDashboard =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isProjects = pathname === "/chat";
  const isActiveWorkspace = pathname.startsWith("/chat/");
  const isChannelScan = pathname.startsWith("/channel/");

  const navItems = [
    { label: "Dashboard", href: "/dashboard", active: isDashboard },
    { label: "Projects", href: "/chat", active: isProjects },
    ...(isActiveWorkspace
      ? [{ label: "Analysis & Chat", href: pathname, active: true }]
      : []),
    ...(isChannelScan
      ? [{ label: "Channel Trends", href: pathname, active: true }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-[#F6F7FB]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark + single-line wordmark */}
        <Link
          href="/dashboard"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="3.2" fill="#8B6EFF" />
              <circle cx="16" cy="8" r="3.2" fill="#C4B5FD" />
              <circle cx="8" cy="16" r="3.2" fill="#60A5FA" />
              <circle cx="16" cy="16" r="3.2" fill="#7C5CFC" />
            </svg>
          </span>
          <span className="text-[17px] font-semibold tracking-tight text-slate-900">
            {BRAND.name}
          </span>
        </Link>

        {/* Zone 2: Floating pill navigation tabs */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1.5 rounded-full bg-white p-1 shadow-[0_1px_4px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/70 md:flex"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400">
            <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
          </span>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-150",
                item.active
                  ? "bg-[#7C5CFC] text-white shadow-[0_4px_12px_-2px_rgba(124,92,252,0.45)]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Mobile compact nav */}
        <nav
          aria-label="Mobile"
          className="flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-slate-200/70 md:hidden"
        >
          <Link
            href="/dashboard"
            className={cn(
              "whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium",
              isDashboard
                ? "bg-[#7C5CFC] text-white"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            Dashboard
          </Link>
          <Link
            href="/chat"
            className={cn(
              "whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium",
              isProjects || isActiveWorkspace
                ? "bg-[#7C5CFC] text-white"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            Projects
          </Link>
        </nav>

        {/* Zone 3: User profile + Sign out */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden items-center gap-2.5 sm:flex">
            {user.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.picture}
                alt={displayName}
                className="h-8 w-8 rounded-full border border-slate-200/80 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EDE9FE] text-xs font-semibold text-[#5B3FD9]">
                {initials}
              </div>
            )}
            <span className="max-w-[140px] truncate text-[13px] font-medium text-slate-700">
              {displayName}
            </span>
          </div>

          <button
            type="button"
            disabled={signingOut}
            onClick={() => {
              setSigningOut(true);
              void signOut({ callbackUrl: "/auth" });
            }}
            aria-label="Sign out"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 text-xs font-medium text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/70 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {signingOut ? "Signing out…" : "Sign out"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navigation;
