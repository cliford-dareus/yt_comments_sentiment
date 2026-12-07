"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { runBenchmarkAction } from "../_actions/run-benchmark";
import type { BenchmarkResult } from "@/lib/benchmark";

type Props = {
  chatId: string;
  videoId?: string | null;
};

const BenchmarkPanel = ({ chatId, videoId }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [manualPeers, setManualPeers] = useState("");
  const [useManual, setUseManual] = useState(false);

  if (!videoId) return null;

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await runBenchmarkAction({
        chatId,
        manualPeers: useManual ? manualPeers : undefined,
      });
      if (res.error || !res.result) {
        setError(res.error ?? "Benchmark failed");
        setLoading(false);
        return;
      }
      setResult(res.result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Benchmark failed");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">Niche Benchmark</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
          Compare top-comment health against similar videos. Manual IDs skip
          YouTube search and save 100 units.
        </p>
      </div>

      <label className="flex items-center gap-2 text-xs text-slate-700">
        <input
          type="checkbox"
          checked={useManual}
          onChange={(e) => setUseManual(e.target.checked)}
          className="rounded border-slate-300 text-[#7C5CFC] focus:ring-[#7C5CFC]"
        />
        Paste competitor video IDs / URLs
      </label>

      {useManual && (
        <textarea
          className="min-h-[64px] w-full rounded-xl border border-slate-200 bg-[#F6F7FB] px-3 py-2 text-xs focus:border-[#7C5CFC] focus:bg-white focus:outline-none"
          placeholder="videoId or youtube.com/watch?v=… (one per line)"
          value={manualPeers}
          onChange={(e) => setManualPeers(e.target.value)}
        />
      )}

      <Button
        type="button"
        size="sm"
        className="h-8 rounded-full bg-[#7C5CFC] px-4 text-xs text-white hover:bg-[#6B4AE8]"
        disabled={loading || (useManual && !manualPeers.trim())}
        onClick={run}
      >
        {loading
          ? "Running…"
          : result
            ? "Re-run benchmark"
            : "Run benchmark"}
      </Button>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {result && (
        <div className="space-y-3 border-t border-slate-100 pt-3">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <p className="text-[11px] text-slate-500">Your score</p>
              <p className="mt-0.5 text-lg font-semibold text-slate-900 tabular-nums">
                {result.sourceHealth?.score ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Peer avg</p>
              <p className="mt-0.5 text-lg font-semibold text-slate-900 tabular-nums">
                {result.peerAvgHealth ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Delta</p>
              <p className="mt-0.5 text-lg font-semibold text-[#7C5CFC] tabular-nums">
                {result.deltaVsPeers != null
                  ? `${result.deltaVsPeers > 0 ? "+" : ""}${result.deltaVsPeers}`
                  : "—"}
              </p>
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-900">
            {result.rankLabel}
          </p>

          <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
            {result.narrative}
          </p>

          {result.peers.length > 0 && (
            <ul className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
              {result.peers.map((p) => (
                <li key={p.videoId} className="py-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <a
                      href={`https://www.youtube.com/watch?v=${p.videoId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="line-clamp-1 font-medium text-[#7C5CFC] hover:underline"
                    >
                      {p.title}
                    </a>
                    <span className="shrink-0 font-mono font-semibold tabular-nums">
                      {p.health?.score ?? "—"}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 tabular-nums">
                    {p.channelTitle}
                    {p.viewCount != null
                      ? ` · ${p.viewCount.toLocaleString()} views`
                      : ""}
                    {` · +${p.positivePct}% / −${p.negativePct}%`}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <p className="text-[11px] leading-relaxed text-slate-400">
            {result.disclaimer} Mode: {result.mode}. Quota used ≈{" "}
            {result.quotaUnitsSpent} units.
          </p>
        </div>
      )}
    </div>
  );
};

export default BenchmarkPanel;
