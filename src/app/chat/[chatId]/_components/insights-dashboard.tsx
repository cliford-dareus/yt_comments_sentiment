"use client";

import { useMemo, useState } from "react";
import { draftCommunityPost } from "../_actions/draft-reply";
import { Button } from "@/components/ui/button";
import type { HealthScoreResult } from "@/lib/health-score";
import BenchmarkPanel from "./benchmark-panel";
import GrowthCoachPanel from "./growth-coach-panel";
import ThemeClustersPanel, {
  type ThemeClusterRow,
} from "./theme-clusters-panel";

type Stats = {
  total: number;
  positive: number;
  negative: number;
  neutral: number;
  unlabeled: number;
  positivePct: number;
  negativePct: number;
  neutralPct: number;
  health?: HealthScoreResult | null;
} | null;

type SampleComment = {
  id: string;
  text: string;
  authorDisplayName: string | null;
  likeCount: number | null;
  sentimentLabel: "positive" | "negative" | "neutral" | null;
};

type Props = {
  chatId: string;
  stats: Stats;
  summary: string | null;
  samples: SampleComment[];
  videoId?: string | null;
  themeClusters?: ThemeClusterRow[];
};

type ExplorerTab = "themes" | "coach" | "brief" | "benchmark";

function SegmentedHealthArc({ score }: { score: number }) {
  const totalSegments = 18;
  const activeSegments = Math.round((Math.max(0, Math.min(100, score)) / 100) * totalSegments);
  const startAngle = -200;
  const endAngle = 20;
  const step = (endAngle - startAngle) / (totalSegments - 1);
  const cx = 72;
  const cy = 68;
  const rInner = 42;
  const rOuter = 58;

  const palette = [
    "#5B3FD9",
    "#6648E8",
    "#7052F5",
    "#7C5CFC",
    "#8668FD",
    "#9176FD",
    "#9D84FE",
    "#A893FE",
    "#B3A1FE",
    "#BEB0FF",
    "#C8BDFF",
    "#D1C8FF",
    "#DAD3FF",
    "#E2DCFF",
    "#E8E4FF",
    "#ECE9FF",
    "#EFEFFF",
    "#F3F2FF",
  ];

  return (
    <div className="relative h-[104px] w-[144px] shrink-0">
      <svg viewBox="0 0 144 104" className="h-full w-full overflow-visible">
        {Array.from({ length: totalSegments }).map((_, idx) => {
          const deg = startAngle + idx * step;
          const rad = (deg * Math.PI) / 180;
          const x1 = cx + rInner * Math.cos(rad);
          const y1 = cy + rInner * Math.sin(rad);
          const x2 = cx + rOuter * Math.cos(rad);
          const y2 = cy + rOuter * Math.sin(rad);
          const filled = idx < activeSegments;

          return (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={filled ? palette[idx] : "#EEF0F6"}
              strokeWidth="6"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="absolute inset-x-0 top-[44px] flex flex-col items-center">
        <span className="text-2xl font-semibold leading-none tracking-tight text-slate-900 tabular-nums">
          {score}
        </span>
        <span className="mt-1 text-[10px] font-medium text-slate-500">
          / 100
        </span>
      </div>
    </div>
  );
}

const InsightsDashboard = ({
  chatId,
  stats,
  summary,
  samples,
  videoId,
  themeClusters = [],
}: Props) => {
  const [showComponents, setShowComponents] = useState(false);
  const [explorerTab, setExplorerTab] = useState<ExplorerTab>("themes");
  const [postLoading, setPostLoading] = useState(false);
  const [communityPost, setCommunityPost] = useState<string | null>(null);
  const [postError, setPostError] = useState<string | null>(null);
  const [postCopied, setPostCopied] = useState(false);

  const topPositive = useMemo(
    () => samples.filter((c) => c.sentimentLabel === "positive").slice(0, 2),
    [samples],
  );

  const topNegative = useMemo(
    () => samples.filter((c) => c.sentimentLabel === "negative").slice(0, 2),
    [samples],
  );

  const handleCommunityPost = async () => {
    setPostLoading(true);
    setPostError(null);
    const result = await draftCommunityPost({ chatId, tone: "friendly" });
    setPostLoading(false);

    if (result.error || !result.post) {
      setPostError(result.error ?? "Failed to draft post");
      return;
    }
    setCommunityPost(result.post);
  };

  const copyPost = async () => {
    if (!communityPost) return;
    try {
      await navigator.clipboard.writeText(communityPost);
      setPostCopied(true);
      setTimeout(() => setPostCopied(false), 1500);
    } catch {
      setPostError("Could not copy");
    }
  };

  if (!stats || stats.total === 0) {
    return (
      <div className="rounded-[22px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
        <h2 className="text-base font-semibold text-slate-900">
          Audience Insights
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Sentiment scores, health breakdown, and themes will appear here once
          comments are analyzed.
        </p>
      </div>
    );
  }

  const health = stats.health ?? null;

  const componentRows = health
    ? [
        {
          key: "sentimentBalance",
          label: "Sentiment balance",
          value: health.components.sentimentBalance,
          hint: "Positive vs negative share",
        },
        {
          key: "engagementQuality",
          label: "Engagement quality",
          value: health.components.engagementQuality,
          hint: "Like-weighted polarity",
        },
        {
          key: "criticismPressure",
          label: "Criticism pressure",
          value: health.components.criticismPressure,
          hint: "Higher = less liked negativity",
        },
        {
          key: "coverage",
          label: "Label coverage",
          value: health.components.coverage,
          hint: "% of comments labeled",
        },
      ]
    : [];

  const explorerTabs: { key: ExplorerTab; label: string }[] = [
    { key: "themes", label: "Themes" },
    { key: "coach", label: "Coach" },
    { key: "brief", label: "Brief" },
    ...(videoId ? [{ key: "benchmark" as const, label: "Benchmark" }] : []),
  ];

  return (
    <div className="space-y-4">
      {/* Health & Sentiment Overview Card */}
      <section className="rounded-[22px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
        {health && (
          <div className="flex items-center gap-4">
            <SegmentedHealthArc score={health.score} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-500">
                Creator Health
              </p>
              <p className="mt-0.5 text-lg font-semibold text-slate-900">
                {health.grade}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {health.summary}
              </p>
              <button
                type="button"
                onClick={() => setShowComponents((v) => !v)}
                className="mt-2 text-xs font-medium text-[#7C5CFC] hover:underline"
              >
                {showComponents ? "Hide breakdown" : "Score breakdown"}
              </button>
            </div>
          </div>
        )}

        {health && showComponents && (
          <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
            {componentRows.map((row) => (
              <div key={row.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {row.value}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#7C5CFC]"
                    style={{ width: `${row.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 4 Clean Open Metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4 lg:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Comments</p>
            <p className="mt-0.5 text-lg font-semibold text-slate-900 tabular-nums">
              {stats.total}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Positive</p>
            <p className="mt-0.5 text-lg font-semibold text-emerald-600 tabular-nums">
              {stats.positivePct}%{" "}
              <span className="text-xs font-normal text-slate-400">
                ({stats.positive})
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Neutral</p>
            <p className="mt-0.5 text-lg font-semibold text-slate-700 tabular-nums">
              {stats.neutralPct}%{" "}
              <span className="text-xs font-normal text-slate-400">
                ({stats.neutral})
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Negative</p>
            <p className="mt-0.5 text-lg font-semibold text-rose-600 tabular-nums">
              {stats.negativePct}%{" "}
              <span className="text-xs font-normal text-slate-400">
                ({stats.negative})
              </span>
            </p>
          </div>
        </div>

        {/* Distribution Bar */}
        <div className="mt-4 space-y-2">
          <div className="flex h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-emerald-500 transition-all"
              style={{ width: `${stats.positivePct}%` }}
            />
            <div
              className="bg-slate-300 transition-all"
              style={{ width: `${stats.neutralPct}%` }}
            />
            <div
              className="bg-rose-500 transition-all"
              style={{ width: `${stats.negativePct}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
            <span>Positive {stats.positivePct}%</span>
            <span aria-hidden="true">·</span>
            <span>Neutral {stats.neutralPct}%</span>
            <span aria-hidden="true">·</span>
            <span>Negative {stats.negativePct}%</span>
          </div>
        </div>

        {/* Highlights */}
        {(topPositive.length > 0 || topNegative.length > 0) && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            {topPositive.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  Top Praise
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {topPositive.map((c) => (
                    <li
                      key={c.id}
                      className="line-clamp-2 text-xs leading-relaxed text-slate-600"
                    >
                      <span className="font-medium text-slate-900">
                        {c.authorDisplayName ?? "Viewer"}:
                      </span>{" "}
                      {c.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {topNegative.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-rose-700">
                  Top Criticism
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {topNegative.map((c) => (
                    <li
                      key={c.id}
                      className="line-clamp-2 text-xs leading-relaxed text-slate-600"
                    >
                      <span className="font-medium text-slate-900">
                        {c.authorDisplayName ?? "Viewer"}:
                      </span>{" "}
                      {c.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Deep-Dive Explorer Card */}
      <section className="rounded-[22px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
        <div className="flex items-center gap-1 rounded-full bg-[#F4F5F9] p-1">
          {explorerTabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setExplorerTab(t.key)}
              className={`flex-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition ${
                explorerTab === t.key
                  ? "bg-[#7C5CFC] text-white shadow-[0_4px_12px_-2px_rgba(124,92,252,0.4)]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {explorerTab === "themes" && (
            <ThemeClustersPanel chatId={chatId} clusters={themeClusters} />
          )}

          {explorerTab === "coach" && <GrowthCoachPanel chatId={chatId} />}

          {explorerTab === "brief" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Creator Brief
                </h3>
                {summary && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-full border-slate-200 px-3.5 text-xs"
                    disabled={postLoading}
                    onClick={handleCommunityPost}
                  >
                    {postLoading
                      ? "Drafting…"
                      : communityPost
                        ? "Regenerate post"
                        : "Draft pinned post"}
                  </Button>
                )}
              </div>

              {postError && <p className="text-xs text-rose-600">{postError}</p>}

              {communityPost && (
                <div className="rounded-2xl bg-[#F6F7FB] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#7C5CFC]">
                      Pinned post draft
                    </span>
                    <button
                      type="button"
                      className="text-xs font-medium text-[#7C5CFC] hover:underline"
                      onClick={copyPost}
                    >
                      {postCopied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                    {communityPost}
                  </p>
                </div>
              )}

              {summary ? (
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                  {summary}
                </p>
              ) : (
                <p className="text-xs text-slate-500">
                  No creator brief generated yet for this project.
                </p>
              )}
            </div>
          )}

          {explorerTab === "benchmark" && (
            <BenchmarkPanel chatId={chatId} videoId={videoId} />
          )}
        </div>
      </section>
    </div>
  );
};

export default InsightsDashboard;
