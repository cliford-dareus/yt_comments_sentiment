import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { BRAND } from "@/lib/brand";

type Props = {
  isAuthenticated: boolean;
};

const Navigation = ({ isAuthenticated }: Props) => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-[#F6F7FB]/95 text-slate-900">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C5CFC] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <span>{BRAND.name}</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a
            href="#showcase"
            className="transition hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            3D Showcase
          </a>
          <a
            href="#features"
            className="transition hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="transition hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            How it works
          </a>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {isAuthenticated ? (
            <Button
              asChild
              className="rounded-full bg-[#7C5CFC] px-5 text-white hover:bg-[#6A48F5] whitespace-nowrap shrink-0"
            >
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                className="hidden rounded-full text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 sm:inline-flex whitespace-nowrap shrink-0"
              >
                <Link href="/auth">Log in</Link>
              </Button>
              <Button
                asChild
                className="rounded-full bg-[#7C5CFC] px-5 text-white hover:bg-[#6A48F5] whitespace-nowrap shrink-0"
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
