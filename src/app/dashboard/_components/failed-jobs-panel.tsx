"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export type FailedJob = {
  id: string;
  videoInput: string;
  videoId: string | null;
  error: string | null;
  stepLabel: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
};

type Props = {
  jobs: FailedJob[];
};

const FailedJobsPanel = ({ jobs: initial }: Props) => {
  const router = useRouter();
  const [jobs, setJobs] = useState(initial);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!jobs.length) return null;

  const handleRetry = async (jobId: string) => {
    setRetryingId(jobId);
    setLocalError(null);

    try {
      const res = await fetch(`/api/jobs/${jobId}/retry`, { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        setLocalError(data?.error ?? "Retry failed");
        setRetryingId(null);
        return;
      }

      if (data.alreadyDone && data.chatId) {
        router.push(`/chat/${data.chatId}`);
        return;
      }

      // Poll until terminal
      const poll = setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/jobs/${jobId}`);
          const statusData = await statusRes.json();
          const job = statusData.job;

          if (!job) return;

          if (job.status === "completed" && job.chatId) {
            clearInterval(poll);
            setJobs((prev) => prev.filter((j) => j.id !== jobId));
            setRetryingId(null);
            router.push(`/chat/${job.chatId}`);
            router.refresh();
          }

          if (job.status === "failed") {
            clearInterval(poll);
            setRetryingId(null);
            setJobs((prev) =>
              prev.map((j) =>
                j.id === jobId
                  ? { ...j, error: job.error ?? j.error }
                  : j,
              ),
            );
            setLocalError(job.error ?? "Retry failed again");
          }
        } catch {
          // keep polling
        }
      }, 1200);

      // Safety timeout 3 min
      setTimeout(() => clearInterval(poll), 180_000);
    } catch {
      setLocalError("Retry failed. Please try again.");
      setRetryingId(null);
    }
  };

  return (
    <section className="mt-6 rounded-[22px] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Failed analyses
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            These jobs didn&apos;t finish. Retry when quota or the network is available.
          </p>
        </div>
      </div>

      {localError && (
        <p className="mt-3 text-xs text-red-600">{localError}</p>
      )}

      <ul className="mt-4 divide-y divide-slate-100">
        {jobs.map((job) => (
          <li
            key={job.id}
            className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">
                {job.videoId ?? job.videoInput}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs text-red-600">
                {job.error ?? "Unknown error"}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 rounded-full border-slate-200 px-4 text-xs"
              disabled={retryingId === job.id}
              onClick={() => handleRetry(job.id)}
            >
              {retryingId === job.id ? "Retrying…" : "Retry"}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default FailedJobsPanel;
