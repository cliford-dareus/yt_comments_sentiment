import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { BRAND } from "@/lib/brand";

type Props = {
  isAuthenticated: boolean;
};

const Navigation = ({ isAuthenticated }: Props) => {
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#0A0B0F]/95 text-slate-100">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-base font-semibold tracking-tight text-white"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF5233] text-white shadow-[0_6px_18px_-6px_rgba(255,82,51,0.8)]">
            <Sparkles className="h-4 w-4" />
          </span>
          <span>{BRAND.name}</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-400 md:flex">
          <a
            href="#showcase"
            className="shrink-0 whitespace-nowrap transition hover:text-white"
          >
            Showcase
          </a>
          <a
            href="#features"
            className="shrink-0 whitespace-nowrap transition hover:text-white"
          >
            Capabilities
          </a>
          <a
            href="#how-it-works"
            className="shrink-0 whitespace-nowrap transition hover:text-white"
          >
            Pipeline
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          {isAuthenticated ? (
            <Button
              asChild
              className="shrink-0 whitespace-nowrap rounded-full bg-[#FF5233] px-5 text-white hover:bg-[#E84122]"
            >
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                className="hidden shrink-0 whitespace-nowrap rounded-full text-slate-300 hover:bg-white/[0.08] hover:text-white sm:inline-flex"
              >
                <Link href="/auth">Log in</Link>
              </Button>
              <Button
                asChild
                className="shrink-0 whitespace-nowrap rounded-full bg-[#FF5233] px-5 text-white shadow-[0_8px_22px_-8px_rgba(255,82,51,0.75)] hover:bg-[#E84122]"
              >
                <Link href="/auth">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navigation;
