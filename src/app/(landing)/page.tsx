import { ShowcaseViewport } from "@/components/landing-3d/showcase-viewport";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Gauge,
  Layers,
  MessageSquareText,
  Reply,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const FEATURES = [
  {
    index: "01",
    icon: Sparkles,
    accent: "#18C98F",
    accentSoft: "rgba(24, 201, 143, 0.14)",
    title: "Per-comment sentiment",
    body: "Label every comment positive, neutral, or critical — with calibrated confidence scores and a creator-ready brief.",
    visual: "sentiment",
  },
  {
    index: "02",
    icon: Layers,
    accent: "#FF5233",
    accentSoft: "rgba(255, 82, 51, 0.14)",
    title: "Themes & triage inbox",
    body: "Cluster criticism, questions, and praise automatically so you know what to fix, answer, or celebrate first.",
    visual: "clusters",
  },
  {
    index: "03",
    icon: Reply,
    accent: "#F5A623",
    accentSoft: "rgba(245, 166, 35, 0.14)",
    title: "Reply assistant",
    body: "Draft on-brand replies in seconds. Save drafts, mark triage resolved, and keep high-value threads moving.",
    visual: "reply",
  },
  {
    index: "04",
    icon: Activity,
    accent: "#38BDF8",
    accentSoft: "rgba(56, 189, 248, 0.14)",
    title: "Channel health scans",
    body: "Sample recent uploads, compare comment climate across videos, and spot cooling trends before they compound.",
    visual: "sparkline",
  },
  {
    index: "05",
    icon: MessageSquareText,
    accent: "#E2E8F0",
    accentSoft: "rgba(226, 232, 240, 0.12)",
    title: "Grounded comment chat",
    body: "Ask natural questions over your entire comment section — backed by real viewer quotes, never invented ones.",
    visual: "quote",
  },
  {
    index: "06",
    icon: Gauge,
    accent: "#FF8A70",
    accentSoft: "rgba(255, 138, 112, 0.14)",
    title: "Quota-aware ingestion",
    body: "Durable background jobs with live progress tracking and soft daily YouTube quota limits so runs stay reliable.",
    visual: "quota",
  },
] as const;

const STEPS = [
  {
    step: "01",
    tag: "INGEST",
    accent: "#E2E8F0",
    title: "Paste a video URL",
    body: "Drop any YouTube video link or ID. We pull top-level comments safely within your daily quota budget.",
    preview: "url",
  },
  {
    step: "02",
    tag: "ANALYZE",
    accent: "#FF5233",
    title: "Scan sentiment & themes",
    body: "A durable background job labels tone, detects recurring topics, and indexes every thread for grounded chat.",
    preview: "scan",
  },
  {
    step: "03",
    tag: "ACT",
    accent: "#18C98F",
    title: "Work the priority queue",
    body: "Read the executive brief, clear urgent questions from the triage inbox, and publish on-brand replies faster.",
    preview: "queue",
  },
] as const;

function FeatureMiniVisual({ kind }: { kind: (typeof FEATURES)[number]["visual"] }) {
  if (kind === "sentiment") {
    return (
      <div className="mt-6 border-t border-white/[0.07] pt-4">
        <div className="flex items-center justify-between font-mono text-[10px] tabular-nums">
          <span className="text-[#18C98F]">68% POS</span>
          <span className="text-[#38BDF8]">21% NEU</span>
          <span className="text-[#FF5233]">11% CRIT</span>
        </div>
        <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full bg-[#18C98F]" style={{ width: "68%" }} />
          <div className="h-full bg-[#38BDF8]" style={{ width: "21%" }} />
          <div className="h-full bg-[#FF5233]" style={{ width: "11%" }} />
        </div>
      </div>
    );
  }

  if (kind === "clusters") {
    return (
      <div className="mt-6 space-y-2 border-t border-white/[0.07] pt-4 font-mono text-[10px]">
        {[
          { label: "Pacing & edits", width: "82%", color: "#18C98F" },
          { label: "Audio & mic", width: "44%", color: "#FF5233" },
          { label: "Gear questions", width: "61%", color: "#38BDF8" },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-3">
            <span className="w-24 truncate text-slate-400">{row.label}</span>
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full"
                style={{ width: row.width, backgroundColor: row.color }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "reply") {
    return (
      <div className="mt-6 border-t border-white/[0.07] pt-4">
        <div className="rounded-xl border border-[#F5A623]/25 bg-[#F5A623]/[0.07] px-3 py-2 text-xs text-slate-300">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F5A623]">
            Draft
          </span>
          <p className="mt-1 truncate text-slate-200">
            “Good catch on the hum at 08:30 — fixed for next upload!”
          </p>
        </div>
      </div>
    );
  }

  if (kind === "sparkline") {
    return (
      <div className="mt-6 border-t border-white/[0.07] pt-4">
        <svg viewBox="0 0 220 38" className="h-9 w-full" aria-hidden="true">
          <line x1="0" y1="30" x2="220" y2="30" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
          <polyline
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="4,28 38,24 72,26 108,16 144,19 180,10 216,7"
          />
          <circle cx="180" cy="10" r="3" fill="#18C98F" />
          <circle cx="216" cy="7" r="3" fill="#38BDF8" />
        </svg>
      </div>
    );
  }

  if (kind === "quote") {
    return (
      <div className="mt-6 border-t border-white/[0.07] pt-4">
        <div className="border-l-2 border-[#FF5233] pl-3 text-xs text-slate-300">
          <p className="truncate text-slate-200">
            “The grading breakdown at 04:12 finally clicked.”
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            @maya.edits · 412 likes
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 border-t border-white/[0.07] pt-4">
      <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-slate-400">
        <span>DAILY QUOTA BUDGET</span>
        <span className="text-slate-200">2,400 / 10,000</span>
      </div>
      <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
        <div className="h-full bg-[#FF8A70]" style={{ width: "24%" }} />
      </div>
    </div>
  );
}

function StepMiniPreview({ kind }: { kind: (typeof STEPS)[number]["preview"] }) {
  if (kind === "url") {
    return (
      <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#0B0D13] px-3.5 py-2.5 font-mono text-[11px] text-slate-400">
        <span className="text-slate-600">https://</span>
        <span className="text-slate-200">youtube.com/watch?v=</span>
        <span className="text-[#FF5233]">8xK4m…</span>
      </div>
    );
  }

  if (kind === "scan") {
    return (
      <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#0B0D13] px-3.5 py-3">
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#FF5233]/30 via-[#FF5233] to-[#FF8A70]" />
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-500">
          <span>SENTIMENT · THEMES</span>
          <span className="tabular-nums text-[#FF8A70]">94% CONF</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 flex items-center justify-between rounded-xl border border-[#18C98F]/25 bg-[#18C98F]/[0.07] px-3.5 py-2.5 font-mono text-[11px]">
      <span className="text-slate-200">@kyleaudio</span>
      <span className="font-semibold text-[#18C98F]">Reply queued →</span>
    </div>
  );
}

export default function Home() {
  return (
    <div
      className="min-h-screen bg-[#0A0B0F] text-slate-100"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
        backgroundSize: "64px 64px",
      }}
    >
      {/* Full-Stage Interactive 3D Showcase Hero */}
      <section className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 sm:px-6 sm:pt-7">
        <div id="showcase" className="scroll-mt-20">
          <ShowcaseViewport />
        </div>
        <p className="mt-3.5 text-center font-mono text-[11px] tracking-wide text-slate-500">
          SIGN IN WITH GOOGLE · INTERACTIVE PREVIEW USES ILLUSTRATIVE COMMENTS · NOT AFFILIATED WITH YOUTUBE
        </p>
      </section>

      {/* Capabilities / Bento Deck */}
      <section
        id="features"
        className="mx-auto max-w-[1320px] scroll-mt-20 border-t border-white/[0.08] px-4 py-20 sm:px-6 sm:py-24"
      >
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
              01 · Platform Capabilities
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[44px]">
              Built for the comment section,
              <span className="block text-slate-500">not vanity metrics.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">
            Go past raw like counts. Read exact viewer tone, recurring issues,
            and priority replies — per upload or across your entire channel.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <article
                key={f.title}
                className="group relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.09] bg-[#101219] p-6 transition duration-300 hover:-translate-y-0.5 hover:border-white/20"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    backgroundImage: `linear-gradient(to right, transparent, ${f.accent}, transparent)`,
                  }}
                  aria-hidden="true"
                />

                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: f.accentSoft, color: f.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-600">
                      {f.index}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {f.body}
                  </p>
                </div>

                <FeatureMiniVisual kind={f.visual} />
              </article>
            );
          })}
        </div>
      </section>

      {/* Pipeline / How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1320px] scroll-mt-20 border-t border-white/[0.08] px-4 py-20 sm:px-6 sm:py-24"
      >
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
              02 · Workflow Pipeline
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[44px]">
              From raw URL
              <span className="block text-slate-500">to creator action.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">
            Three clean stages turn thousands of scattered comments into clear
            decisions you can act on immediately.
          </p>
        </div>

        <div className="relative grid gap-5 md:grid-cols-3">
          {/* Connecting dashed pipeline rail on desktop (echoes workflow hub connectors) */}
          <div
            className="pointer-events-none absolute left-[12%] right-[12%] top-[52px] hidden border-t border-dashed border-white/15 md:block"
            aria-hidden="true"
          />

          {STEPS.map((s) => (
            <div
              key={s.step}
              className="relative flex flex-col justify-between rounded-[24px] border border-white/[0.09] bg-[#101219] p-6 sm:p-7"
            >
              <div>
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/12 bg-[#0B0D13] font-mono text-xs font-semibold tabular-nums"
                    style={{ color: s.accent }}
                  >
                    {s.step}
                  </span>
                  <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-slate-500">
                    {s.tag}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-semibold tracking-tight text-white">
                  {s.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {s.body}
                </p>
              </div>

              <StepMiniPreview kind={s.preview} />
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="mx-auto max-w-[1320px] border-t border-white/[0.08] px-4 py-20 sm:px-6">
        <div
          className="relative overflow-hidden rounded-[28px] border border-white/12 bg-[#0F1219] px-6 py-16 text-center shadow-[0_32px_90px_-32px_rgba(0,0,0,0.9)] sm:px-12 sm:py-20"
          style={{
            backgroundImage:
              "radial-gradient(620px circle at 50% 0%, rgba(255, 82, 51, 0.16), transparent 65%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 48px 48px, 48px 48px",
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF5233]/80 to-transparent"
            aria-hidden="true"
          />

          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF5233]">
            03 · Ready to start
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-semibold leading-[1.06] tracking-tight text-white sm:text-4xl lg:text-5xl">
            Stop guessing
            <span className="block text-slate-500">what the comments mean.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
            Sign in, paste any YouTube video, and unlock per-comment sentiment,
            theme clusters, reply drafts, and grounded chat in one workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-[#FF5233] px-8 text-sm font-semibold text-white shadow-[0_12px_32px_-10px_rgba(255,82,51,0.75)] hover:bg-[#E84122] whitespace-nowrap shrink-0"
            >
              <Link href="/auth" className="inline-flex items-center gap-2">
                Open {BRAND.name}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-full border-white/15 bg-white/[0.04] px-7 text-sm font-semibold text-slate-100 hover:border-white/30 hover:bg-white/[0.08] hover:text-white whitespace-nowrap shrink-0"
            >
              <a href="#showcase" className="inline-flex items-center gap-1.5">
                Back to showcase
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-4 text-center text-sm text-slate-500 sm:flex-row sm:text-left">
          <div className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#FF5233] text-white">
              <Sparkles className="h-3 w-3" />
            </span>
            <span className="font-semibold text-white">{BRAND.name}</span>
          </div>
          <p className="text-slate-400">{BRAND.shortDescription}</p>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Not affiliated with YouTube or Google
          </p>
        </div>
      </footer>
    </div>
  );
}
