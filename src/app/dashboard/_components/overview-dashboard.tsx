"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  MessageSquareText,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import CreateProjectDialog from "./create-project-dialog";
import ChannelScanDialog from "./channel-scan-dialog";
import FailedJobsPanel from "./failed-jobs-panel";
import type { DashboardOverviewData } from "../_actions/get-dashboard-overview";

type FailedJobRow = {
  id: string;
  videoInput: string;
  videoId: string | null;
  error: string | null;
  stepLabel: string | null;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  firstName: string;
  overview: DashboardOverviewData;
  failedJobs: FailedJobRow[];
};

function SegmentedRadialGauge({
  value,
  label,
}: {
  value: number | null;
  label: string;
}) {
  const totalSegments = 20;
  const pct = value == null ? 0 : Math.max(0, Math.min(100, value));
  const activeSegments = Math.round((pct / 100) * totalSegments);
  const startAngle = -200;
  const endAngle = 20;
  const step = (endAngle - startAngle) / (totalSegments - 1);

  const cx = 120;
  const cy = 112;
  const rInner = 68;
  const rOuter = 94;

  const segmentColors = [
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
    "#F2F2FF",
    "#F4F4FF",
    "#F6F6FF",
  ];

  return (
    <div className="relative mx-auto flex w-full max-w-[240px] flex-col items-center">
      <svg
        viewBox="0 0 240 165"
        className="w-full overflow-visible"
        aria-label={label}
      >
        {Array.from({ length: totalSegments }).map((_, idx) => {
          const deg = startAngle + idx * step;
          const rad = (deg * Math.PI) / 180;
          const x1 = cx + rInner * Math.cos(rad);
          const y1 = cy + rInner * Math.sin(rad);
          const x2 = cx + rOuter * Math.cos(rad);
          const y2 = cy + rOuter * Math.sin(rad);
          const filled = value != null && idx < activeSegments;

          return (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={filled ? segmentColors[idx] : "#EEF0F6"}
              strokeWidth="8.5"
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      <div className="absolute inset-x-0 top-[76px] flex flex-col items-center text-center">
        <span className="text-[32px] font-semibold leading-none tracking-tight text-slate-900 tabular-nums">
          {value != null ? `${value}%` : "—"}
        </span>
        <span className="mt-1.5 text-xs font-medium text-slate-500">
          {label}
        </span>
      </div>
    </div>
  );
}

export default function OverviewDashboard({
  firstName,
  overview,
  failedJobs,
}: Props) {
  const { projects, channelScans, summary } = overview;
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);
  const [barMetric, setBarMetric] = useState<"health" | "positive">("health");
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  const trendProjects = useMemo(
    () => projects.slice(0, 8).reverse(),
    [projects],
  );

  const activeTrendIdx =
    hoveredTrendIdx != null && hoveredTrendIdx < trendProjects.length
      ? hoveredTrendIdx
      : trendProjects.length > 0
        ? Math.max(0, trendProjects.length - 1)
        : null;

  const chartW = 640;
  const chartH = 210;
  const padX = 28;
  const padTop = 26;
  const padBottom = 30;
  const usableW = chartW - padX * 2;
  const usableH = chartH - padTop - padBottom;

  const trendPoints = useMemo(() => {
    if (!trendProjects.length) return [];
    return trendProjects.map((p, i) => {
      const x =
        trendProjects.length === 1
          ? padX + usableW / 2
          : padX + (i / (trendProjects.length - 1)) * usableW;
      const healthVal = p.healthScore ?? p.positivePct;
      const posVal = p.positivePct;
      const yHealth = padTop + usableH - (healthVal / 100) * usableH;
      const yPos = padTop + usableH - (posVal / 100) * usableH;
      return { x, yHealth, yPos, healthVal, posVal, project: p };
    });
  }, [trendProjects, usableH, usableW]);

  const healthLinePath = useMemo(() => {
    if (!trendPoints.length) return "";
    return trendPoints
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.yHealth}`)
      .join(" ");
  }, [trendPoints]);

  const posLinePath = useMemo(() => {
    if (!trendPoints.length) return "";
    return trendPoints
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.yPos}`)
      .join(" ");
  }, [trendPoints]);

  const areaHatchPath = useMemo(() => {
    if (!trendPoints.length) return "";
    const first = trendPoints[0];
    const last = trendPoints[trendPoints.length - 1];
    const topPts = trendPoints
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${Math.min(pt.yHealth, pt.yPos)}`)
      .join(" ");
    const bottomY = padTop + usableH;
    return `${topPts} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`;
  }, [trendPoints, usableH]);

  const barProjects = useMemo(() => projects.slice(0, 8), [projects]);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-7 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[30px] font-semibold tracking-tight text-slate-900 sm:text-[34px]">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {firstName} · Track audience sentiment, triage
            priority replies, and monitor channel health
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ChannelScanDialog />
          <CreateProjectDialog />
        </div>
      </div>

      {/* 4-Column Open KPI Strip */}
      <section
        aria-label="Key metrics"
        className="mt-7 grid grid-cols-2 gap-6 lg:grid-cols-4"
      >
        <div>
          <p className="text-[13px] font-medium text-slate-500">
            Videos Analyzed
          </p>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="text-[32px] font-semibold leading-none tracking-tight text-slate-900 tabular-nums">
              {summary.projectCount}
            </span>
            <span className="text-xs text-slate-500">
              {channelScans.length > 0
                ? `· ${channelScans.length} channel scans`
                : "· Active projects"}
            </span>
          </div>
        </div>

        <div>
          <p className="text-[13px] font-medium text-slate-500">
            Comments Processed
          </p>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="text-[32px] font-semibold leading-none tracking-tight text-slate-900 tabular-nums">
              {summary.totalComments.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">
              {summary.totalComments > 0
                ? `· ${summary.avgPositivePct}% avg positive`
                : "· Ready to analyze"}
            </span>
          </div>
        </div>

        <div>
          <p className="text-[13px] font-medium text-slate-500">
            Open Triage
          </p>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="text-[32px] font-semibold leading-none tracking-tight text-slate-900 tabular-nums">
              {summary.openTriageCount}
            </span>
            <span className="text-xs text-slate-500">
              · Replies needing review
            </span>
          </div>
        </div>

        <div>
          <p className="text-[13px] font-medium text-slate-500">AI Queries</p>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="text-[32px] font-semibold leading-none tracking-tight text-slate-900 tabular-nums">
              {summary.aiQueriesCount}
            </span>
            <span className="text-xs text-slate-500">
              · Comment chat turns
            </span>
          </div>
        </div>
      </section>

      {/* Row 1: 8/4 Asymmetric Trend Chart + Recent Projects */}
      <div className="mt-7 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Sentiment Trend Card */}
        <section className="flex flex-col justify-between rounded-[22px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Audience Sentiment Trend
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Health score and positive sentiment share across recent video
                analyses
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded-full bg-[#38BDF8]" />
                Positive %
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded-full bg-[#7C5CFC]" />
                Health
              </span>
            </div>
          </div>

          {trendPoints.length > 0 ? (
            <div className="relative mt-4">
              {/* Floating tooltip for active point */}
              {activeTrendIdx != null && trendPoints[activeTrendIdx] && (
                <div
                  className="mb-2 flex items-center justify-between gap-4 rounded-xl bg-[#F8F9FC] px-3.5 py-2 text-xs ring-1 ring-slate-200/70 sm:hidden"
                >
                  <span className="truncate font-medium text-slate-900">
                    {trendPoints[activeTrendIdx].project.title}
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-600">
                    Health {trendPoints[activeTrendIdx].healthVal} · +
                    {trendPoints[activeTrendIdx].posVal}%
                  </span>
                </div>
              )}

              <div className="relative">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="h-[220px] w-full overflow-visible"
                  role="img"
                  aria-label="Sentiment trend across recent projects"
                >
                  <defs>
                    <pattern
                      id="sentimentHatch"
                      width="7"
                      height="7"
                      patternTransform="rotate(38 0 0)"
                      patternUnits="userSpaceOnUse"
                    >
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="7"
                        stroke="#7C5CFC"
                        strokeOpacity="0.2"
                        strokeWidth="1.5"
                      />
                    </pattern>
                  </defs>

                  {/* Baseline grid */}
                  {[0, 0.5, 1].map((t, i) => {
                    const y = padTop + usableH * t;
                    return (
                      <line
                        key={i}
                        x1={padX}
                        y1={y}
                        x2={chartW - padX}
                        y2={y}
                        stroke="#EEF0F6"
                        strokeDasharray="3 4"
                      />
                    );
                  })}

                  {/* Hatched area */}
                  <path d={areaHatchPath} fill="url(#sentimentHatch)" />

                  {/* Positive % line */}
                  <path
                    d={posLinePath}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Health line */}
                  <path
                    d={healthLinePath}
                    fill="none"
                    stroke="#7C5CFC"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Highlight capsule & interactive dots */}
                  {trendPoints.map((pt, i) => {
                    const isActive = activeTrendIdx === i;
                    const topY = Math.min(pt.yHealth, pt.yPos) - 10;
                    const barHeight = padTop + usableH - topY + 6;
                    return (
                      <g
                        key={pt.project.id}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredTrendIdx(i)}
                      >
                        {isActive && (
                          <rect
                            x={pt.x - 10}
                            y={topY}
                            width="20"
                            height={Math.max(24, barHeight)}
                            rx="10"
                            fill="#7C5CFC"
                            fillOpacity="0.22"
                            stroke="#7C5CFC"
                            strokeOpacity="0.55"
                            strokeWidth="1.25"
                          />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.yPos}
                          r={isActive ? 4 : 2.5}
                          fill="#0EA5E9"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.yHealth}
                          r={isActive ? 4.5 : 2.75}
                          fill="#7C5CFC"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                        <text
                          x={pt.x}
                          y={chartH - 6}
                          textAnchor="middle"
                          className="fill-slate-400 text-[10px]"
                        >
                          {pt.project.title.slice(0, 10)}
                        </text>
                        <rect
                          x={pt.x - 24}
                          y={0}
                          width="48"
                          height={chartH}
                          fill="transparent"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Desktop floating tooltip card */}
                {activeTrendIdx != null && trendPoints[activeTrendIdx] && (
                  <div
                    className="pointer-events-none absolute top-2 hidden rounded-xl bg-white/95 p-3 text-xs shadow-[0_10px_30px_-6px_rgba(15,23,42,0.12)] ring-1 ring-slate-200/80 backdrop-blur-sm sm:block"
                    style={{
                      left: `${Math.min(
                        68,
                        Math.max(
                          6,
                          (trendPoints[activeTrendIdx].x / chartW) * 100 - 10,
                        ),
                      )}%`,
                      minWidth: "172px",
                    }}
                  >
                    <p className="max-w-[190px] truncate font-semibold text-slate-900">
                      {trendPoints[activeTrendIdx].project.title}
                    </p>
                    <div className="mt-1.5 space-y-1">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-slate-500">Positive share</span>
                        <span className="font-mono font-semibold text-[#0EA5E9] tabular-nums">
                          {trendPoints[activeTrendIdx].posVal}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-slate-500">Health score</span>
                        <span className="font-mono font-semibold text-[#7C5CFC] tabular-nums">
                          {trendPoints[activeTrendIdx].healthVal}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-5 flex h-[210px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#FAFBFD] px-6 text-center">
              <BarChart3
                className="h-7 w-7 text-[#7C5CFC]/70"
                strokeWidth={1.75}
              />
              <p className="mt-3 text-sm font-medium text-slate-800">
                No trend data yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Analyze a YouTube video to plot sentiment balance and health
                scores across your uploads.
              </p>
            </div>
          )}
        </section>

        {/* Right: Recent Projects Card (echoing Recent Alerts) */}
        <section className="flex flex-col rounded-[22px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 lg:col-span-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Recent Projects
            </h2>
            <Link
              href="/chat"
              className="text-xs font-medium text-[#7C5CFC] hover:underline"
            >
              View all
            </Link>
          </div>

          {projects.length > 0 ? (
            <ul className="mt-4 flex-1 divide-y divide-slate-100">
              {projects.slice(0, 4).map((project) => {
                const scoreLabel =
                  project.healthScore != null
                    ? `${project.healthScore}/100`
                    : `${project.positivePct}%`;
                const statusLabel =
                  project.healthScore == null
                    ? "Pending"
                    : project.healthScore >= 70
                      ? "Healthy"
                      : project.healthScore >= 50
                        ? "Mixed"
                        : "Needs review";

                return (
                  <li key={project.id} className="py-3 first:pt-1 last:pb-0">
                    <Link
                      href={`/chat/${project.id}`}
                      className="group flex items-center justify-between gap-3 rounded-xl p-1.5 -mx-1.5 transition hover:bg-[#F6F7FB]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F5F9] text-slate-600 transition group-hover:bg-[#EDE9FE] group-hover:text-[#7C5CFC]">
                          <MessageSquareText
                            className="h-4 w-4"
                            strokeWidth={1.75}
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {project.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
                            {project.totalComments} comments ·{" "}
                            {project.openTriage} triage open
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold text-slate-900 tabular-nums">
                          {scoreLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {statusLabel}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#FAFBFD] px-5 py-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                No projects yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Paste a YouTube video URL using &ldquo;New video analysis&rdquo;
                above.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Row 2: 4/8 Asymmetric Radial Health Arc + Volume Bar Chart */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left: Segmented Radial Arc Overview */}
        <section className="flex flex-col justify-between rounded-[22px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Health Overview
            </h2>
            <Link
              href="/chat"
              aria-label="Open projects"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F7FB] text-slate-500 transition hover:bg-[#EDE9FE] hover:text-[#7C5CFC]"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="my-4 flex flex-1 items-center justify-center">
            <SegmentedRadialGauge
              value={summary.avgHealthScore}
              label={
                summary.avgHealthScore != null
                  ? "Avg Health Score"
                  : "No scores yet"
              }
            />
          </div>

          <p className="text-center text-xs text-slate-500">
            Weighted by positive balance and like engagement across your
            projects
          </p>
        </section>

        {/* Right: Gradient Bar Chart Card */}
        <section className="flex flex-col justify-between rounded-[22px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Project Comparison
              </p>
              <p className="mt-1 text-[26px] font-semibold leading-tight tracking-tight text-slate-900 tabular-nums">
                {summary.totalComments.toLocaleString()}{" "}
                <span className="text-base font-medium text-slate-500">
                  comments total
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-full bg-[#F4F5F9] p-1">
              <button
                type="button"
                onClick={() => setBarMetric("health")}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  barMetric === "health"
                    ? "bg-[#7C5CFC] text-white shadow-[0_4px_12px_-2px_rgba(124,92,252,0.4)]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Health
              </button>
              <button
                type="button"
                onClick={() => setBarMetric("positive")}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  barMetric === "positive"
                    ? "bg-[#7C5CFC] text-white shadow-[0_4px_12px_-2px_rgba(124,92,252,0.4)]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Positive %
              </button>
            </div>
          </div>

          {barProjects.length > 0 ? (
            <div className="mt-6">
              <div className="flex h-44 items-end gap-3 border-b border-slate-100 pb-2">
                {barProjects.map((project, idx) => {
                  const val =
                    barMetric === "health"
                      ? (project.healthScore ?? project.positivePct)
                      : project.positivePct;
                  const heightPct = Math.max(8, Math.min(100, val));
                  const isHovered = hoveredBarIdx === idx;

                  return (
                    <Link
                      key={project.id}
                      href={`/chat/${project.id}`}
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                      className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5 min-w-0"
                    >
                      <span
                        className={`text-[11px] font-medium tabular-nums transition-opacity ${
                          isHovered ? "text-[#7C5CFC]" : "text-slate-400"
                        }`}
                      >
                        {val}
                      </span>
                      <div
                        className="w-full max-w-[52px] rounded-t-xl transition-transform duration-150 group-hover:-translate-y-0.5"
                        style={{
                          height: `${heightPct}%`,
                          background: isHovered
                            ? "linear-gradient(180deg, #6B4AE8 0%, #B4A2FF 100%)"
                            : "linear-gradient(180deg, #8B6EFF 0%, #ECE8FF 100%)",
                        }}
                      />
                    </Link>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-3">
                {barProjects.map((project) => (
                  <p
                    key={project.id}
                    className="flex-1 truncate text-center text-[11px] text-slate-500"
                    title={project.title}
                  >
                    {project.title}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-6 flex h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-[#FAFBFD] px-6 text-center">
              <Sparkles
                className="h-6 w-6 text-[#7C5CFC]/70"
                strokeWidth={1.75}
              />
              <p className="mt-2.5 text-sm font-medium text-slate-700">
                Compare videos side by side
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Each analyzed video appears here with health score and positive
                sentiment breakdown.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Recent Channel Scans (only if present) */}
      {channelScans.length > 0 && (
        <section className="mt-5 rounded-[22px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">
              Channel Trend Scans
            </h2>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {channelScans.map((scan) => (
              <Link
                key={scan.id}
                href={`/channel/${scan.id}`}
                className="group flex items-center justify-between gap-3 rounded-2xl bg-[#F8F9FC] p-4 ring-1 ring-slate-200/60 transition hover:bg-[#F3F0FF] hover:ring-[#7C5CFC]/30"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {scan.channelTitle ?? scan.channelInput}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {scan.videoCount ?? 0} videos · {scan.status}
                  </p>
                </div>
                <TrendingUp className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#7C5CFC]" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Failed Jobs (only if present) */}
      <FailedJobsPanel jobs={failedJobs} />
    </div>
  );
}
