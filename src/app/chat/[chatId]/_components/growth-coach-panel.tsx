"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  getGrowthAdviceAction,
  type GrowthAdvice,
} from "../_actions/growth-advice";

type Props = {
  chatId: string;
};

const priorityText: Record<
  GrowthAdvice["nextSteps"][number]["priority"],
  string
> = {
  high: "text-rose-600",
  medium: "text-amber-600",
  low: "text-slate-500",
};

const GrowthCoachPanel = ({ chatId }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [advice, setAdvice] = useState<GrowthAdvice | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    const result = await getGrowthAdviceAction(chatId);
    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }
    setAdvice(result.advice);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">Growth Coach</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Actionable steps grounded in your comment data
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          className="h-8 shrink-0 rounded-full bg-[#7C5CFC] px-3.5 text-xs text-white hover:bg-[#6B4AE8]"
          disabled={loading}
          onClick={run}
        >
          {loading
            ? "Building…"
            : advice
              ? "Refresh"
              : "Get plan"}
        </Button>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      {advice && (
        <div className="space-y-4 border-t border-slate-100 pt-3">
          <p className="text-xs font-medium leading-relaxed text-slate-900">
            {advice.headline}
          </p>

          {advice.nextSteps.length > 0 && (
            <section className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-700">
                Next steps
              </h4>
              <ol className="space-y-2">
                {advice.nextSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs text-slate-700"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F3F0FF] text-[11px] font-semibold text-[#7C5CFC]">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="leading-relaxed">{step.action}</p>
                      <p
                        className={`mt-0.5 text-[11px] font-medium capitalize ${priorityText[step.priority]}`}
                      >
                        {step.priority} priority
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {advice.videoImprovements.length > 0 && (
            <section className="space-y-2 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-700">
                Improve the next video
              </h4>
              <div className="space-y-2">
                {advice.videoImprovements.map((item, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-[#F6F7FB] px-3 py-2.5"
                  >
                    <p className="text-xs font-semibold text-slate-900">
                      {item.title}
                    </p>
                    {item.why && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        <span className="font-medium text-slate-600">Why: </span>
                        {item.why}
                      </p>
                    )}
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      <span className="font-medium text-slate-800">How: </span>
                      {item.how}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {advice.doubleDown.length > 0 && (
            <section className="space-y-1.5 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-700">
                Double down
              </h4>
              <ul className="space-y-1">
                {advice.doubleDown.map((line, i) => (
                  <li
                    key={i}
                    className="flex gap-2 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="shrink-0 font-semibold text-emerald-600">
                      +
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {advice.channelGrowth.length > 0 && (
            <section className="space-y-1.5 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-semibold text-slate-700">
                Channel growth
              </h4>
              <ul className="space-y-1">
                {advice.channelGrowth.map((line, i) => (
                  <li
                    key={i}
                    className="flex gap-2 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="shrink-0 font-semibold text-[#7C5CFC]">
                      →
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default GrowthCoachPanel;
