"use client";

import Navigation from "@/components/ds-navigation";

type User = {
  id: string;
  email: string;
  fullName?: string | null;
  picture?: string | null;
};

/**
 * Unified top-bar workspace shell with soft off-white canvas (#F6F7FB).
 */
export default function AppShell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7FB] text-slate-900">
      <Navigation user={user} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
