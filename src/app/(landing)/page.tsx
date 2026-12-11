import { ShowcaseViewport } from "@/components/landing-3d/showcase-viewport";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import {
  Activity,
  ArrowRight,
  Gauge,
  Layers,
  MessageSquareText,
  Reply,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const FEATURES = [
  {
    icon: Sparkles,
    title: "Per-comment sentiment",
    body: "Label every comment positive, negative, or neutral — with confidence scores and a creator-ready brief.",
  },
  {
    icon: Layers,
    title: "Themes & triage inbox",
    body: "Cluster criticism, questions, and praise so you know what to fix, answer, or celebrate first.",
  },
  {
    icon: Reply,
    title: "Reply assistant",
    body: "Draft on-brand replies in seconds. Save drafts, mark triage done, keep the conversation moving.",
  },
  {
    icon: Activity,
    title: "Channel health scans",
    body: "Sample recent uploads, compare comment climate, and spot cooling trends before they compound.",
  },
  {
    icon: MessageSquareText,
    title: "Chat with your comments",
    body: "Ask natural questions over your comment section — grounded in real comments, not invented ones.",
  },
  {
    icon: Gauge,
    title: "Quota-aware YouTube fetch",
    body: "Background jobs with progress tracking and soft daily quota limits so analysis stays reliable.",
  },
] as const;

const STEPS = [
  {
    step: "01",
    title: "Paste a video",
    body: "Drop a YouTube URL or ID. We fetch top-level comments within your quota budget.",
  },
  {
    step: "02",
    title: "Let analysis run",
    body: "A durable background job labels sentiment, builds themes, and indexes context for chat.",
  },
  {
    step: "03",
    title: "Act on insights",
    body: "Read the brief, work the triage inbox, draft replies, or ask the assistant what people care about.",
  },
] as const;

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900">
      {/* Hero + Interactive 3D Showcase */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7C5CFC]">
              For YouTube creators
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
              {BRAND.tagline}
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-slate-600">
              {BRAND.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-11 rounded-full bg-[#7C5CFC] px-6 text-sm font-semibold text-white hover:bg-[#6A48F5] whitespace-nowrap shrink-0"
              >
                <Link href="/auth" className="inline-flex items-center gap-2">
                  Get started free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 rounded-full border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <a href="#features">See features</a>
              </Button>
              <span className="text-xs text-slate-500">
                Sign in with Google · not affiliated with YouTube
              </span>
            </div>
          </div>
        </div>

        {/* 3D Interactive Product Architecture Showcase */}
        <div id="showcase" className="mt-8 scroll-mt-20">
          <ShowcaseViewport />
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7C5CFC]">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Built for the comment section, not vanity metrics
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600">
            Go beyond likes. Understand tone, recurring issues, and what to
            reply to — per video or across a channel.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-[22px] border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.12)] transition hover:-translate-y-0.5 hover:border-[#7C5CFC]/30"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C5CFC]/10 text-[#7C5CFC]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {f.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6"
      >
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7C5CFC]">
            Workflow
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            How it works
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-slate-600">
            Three steps from URL to actionable audience insight.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="rounded-[22px] border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.1)]"
            >
              <span className="font-mono text-xs font-semibold tabular-nums text-[#7C5CFC]">
                {s.step}
              </span>
              <h3 className="mt-2.5 text-lg font-semibold text-slate-900">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="rounded-[26px] border border-slate-200/90 bg-slate-900 px-6 py-14 text-center text-white shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)] sm:px-12">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Stop guessing what the comments mean
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
            Sign in, paste a video, and get sentiment, themes, and reply drafts
            in one place.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-8 h-12 rounded-full bg-[#7C5CFC] px-8 text-base font-semibold text-white hover:bg-[#6A48F5] whitespace-nowrap shrink-0"
          >
            <Link href="/auth">Open {BRAND.name}</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center text-sm text-slate-500 sm:flex-row sm:text-left">
          <span className="font-semibold text-slate-800">{BRAND.name}</span>
          <p>{BRAND.shortDescription}</p>
          <p>Not affiliated with YouTube or Google</p>
        </div>
      </footer>
    </div>
  );
}
