"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { rerunThemesAndTriageAction } from "../_actions/triage-actions";
import { useRouter } from "next/navigation";

export type ThemeClusterRow = {
  id: string;
  themeKey: string;
  label: string;
  polarity: string | null;
  commentCount: number;
  likeWeight: number;
  summary: string | null;
};

type Props = {
  chatId: string;
  clusters: ThemeClusterRow[];
};

const ThemeClustersPanel = ({ chatId, clusters }: Props) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const negatives = clusters.filter(
    (c) => c.polarity === "negative" || c.polarity === "mixed",
  );
  const positives = clusters.filter((c) => c.polarity === "positive");

  const rerun = async () => {
    setLoading(true);
    setError(null);
    const res = await rerunThemesAndTriageAction(chatId);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Issue Themes</h3>
          <p className="text-xs text-slate-500">
            Recurring critique &amp; praise clusters
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 rounded-full border-slate-200 px-3.5 text-xs"
          disabled={loading}
          onClick={rerun}
        >
          {loading ? "Clustering…" : clusters.length ? "Refresh" : "Build themes"}
        </Button>
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {!clusters.length && (
        <p className="text-xs text-slate-500">
          No themes yet. Run analysis or select Build themes after comments are
          labeled.
        </p>
      )}

      {negatives.length > 0 && (
        <div className="divide-y divide-slate-100">
          {negatives.map((c) => (
            <div key={c.id} className="py-2.5 first:pt-1 last:pb-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  {c.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-rose-600 tabular-nums">
                  {c.commentCount} · {c.likeWeight} likes
                </span>
              </div>
              {c.summary && (
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {c.summary}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {positives.length > 0 && (
        <div className="border-t border-slate-100 pt-3">
          <p className="mb-1.5 text-xs font-semibold text-emerald-700">
            Praise themes
          </p>
          <div className="divide-y divide-slate-100">
            {positives.map((c) => (
              <div
                key={c.id}
                className="flex items-baseline justify-between gap-2 py-2 first:pt-0 last:pb-0"
              >
                <span className="text-xs font-medium text-slate-800">
                  {c.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums">
                  {c.commentCount} · {c.likeWeight} likes
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeClustersPanel;
