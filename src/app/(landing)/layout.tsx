import Navigation from "@/components/navigation";
import { getUser } from "@/lib/auth";

interface LandingLayoutProps {
  children: React.ReactNode;
}

export default async function LandingLayout({ children }: LandingLayoutProps) {
  const user = await getUser();

  return (
    <main className="relative min-h-screen bg-[#0A0B0F] text-slate-100">
      <Navigation isAuthenticated={Boolean(user?.id)} />
      {children}
    </main>
  );
}
