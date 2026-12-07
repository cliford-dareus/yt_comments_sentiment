"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  draftReplyToComment,
  saveReplyDraft,
  type ReplyTone,
} from "../_actions/draft-reply";
import { postYoutubeReply } from "../_actions/post-youtube-reply";
import { updateTriageStatusAction } from "../_actions/triage-actions";
import { THEME_CATALOG } from "@/lib/theme-catalog";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export type TriageItem = {
  id: string;
  text: string;
  authorDisplayName: string | null;
  likeCount: number | null;
  sentimentLabel: "positive" | "negative" | "neutral" | null;
  themeKey: string | null;
  replyDraft: string | null;
  triageStatus: "open" | "drafted" | "done" | "skipped" | null;
  triagePriority: number | null;
  triageReason: string | null;
};

type Props = {
  chatId: string;
  items: TriageItem[];
};

type StatusFilter = "active" | "open" | "drafted" | "done" | "skipped";

const TriageInbox = ({ chatId, items: initial }: Props) => {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<StatusFilter>("active");
  const [tone, setTone] = useState<ReplyTone>("friendly");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [postingId, setPostingId] = useState<string | null>(null);
  const [postedId, setPostedId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const i of initial) {
      if (i.replyDraft) map[i.id] = i.replyDraft;
    }
    return map;
  });

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (filter === "active")
        return i.triageStatus === "open" || i.triageStatus === "drafted";
      return i.triageStatus === filter;
    });
  }, [items, filter]);

  const setStatus = async (
    id: string,
    status: "open" | "drafted" | "done" | "skipped",
  ) => {
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, triageStatus: status } : x)),
    );
    await updateTriageStatusAction({ chatId, commentId: id, status });
    router.refresh();
  };

  const draft = async (id: string) => {
    setLoadingId(id);
    setErrorById((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    const result = await draftReplyToComment({ chatId, commentId: id, tone });
    setLoadingId(null);
    if (result.variants?.[0]) {
      setDrafts((prev) => ({ ...prev, [id]: result.variants![0] }));
      await setStatus(id, "drafted");
    } else if (result.error) {
      setErrorById((prev) => ({ ...prev, [id]: result.error! }));
    }
  };

  const save = async (id: string) => {
    const text = drafts[id]?.trim();
    if (!text) return;
    await saveReplyDraft({ chatId, commentId: id, draft: text });
    await setStatus(id, "drafted");
  };

  const replyOnYoutube = async (id: string) => {
    const text = drafts[id]?.trim();
    if (!text) return;

    setPostingId(id);
    setErrorById((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    const result = await postYoutubeReply({
      chatId,
      commentId: id,
      text,
    });

    setPostingId(null);

    if (result.error) {
      setErrorById((prev) => ({ ...prev, [id]: result.error! }));
      return;
    }

    setPostedId(id);
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, triageStatus: "done" } : x)),
    );
    setTimeout(() => setPostedId(null), 2500);
    router.refresh();
  };

  const filters: { key: StatusFilter; label: string }[] = [
    { key: "active", label: "Active" },
    { key: "open", label: "Open" },
    { key: "drafted", label: "Drafted" },
    { key: "done", label: "Done" },
    { key: "skipped", label: "Skipped" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Triage inbox</h2>
          <p className="text-xs text-slate-500">
            High-priority criticism, questions, and superfans
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {filtered.length}
        </span>
      </div>

      {/* Filter buttons */}
      <div className="mb-2.5 flex flex-wrap gap-1">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium transition ${
              filter === f.key
                ? "bg-slate-900 text-white"
                : "bg-[#F4F5F9] text-slate-600 hover:text-slate-900"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Tone selector */}
      <div className="mb-3 flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-3">
        <span className="text-[11px] font-medium text-slate-500">Tone:</span>
        {(["friendly", "professional", "playful", "apologetic"] as ReplyTone[]).map(
          (t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTone(t)}
              className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize transition ${
                tone === t
                  ? "bg-[#7C5CFC] text-white"
                  : "bg-[#F4F5F9] text-slate-600 hover:text-slate-900"
              }`}
            >
              {t}
            </button>
          ),
        )}
      </div>

      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="flex h-36 items-center justify-center text-center">
            <p className="max-w-[240px] text-xs leading-relaxed text-slate-500">
              Inbox empty for this filter. Run or refresh themes if analysis just
              finished.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const themeLabel = item.themeKey
              ? THEME_CATALOG[item.themeKey]?.label ?? item.themeKey
              : null;

            return (
              <div
                key={item.id}
                className="space-y-2.5 py-3.5 first:pt-1 last:pb-1 text-sm"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[13px] font-semibold text-slate-900">
                      {item.authorDisplayName ?? "Viewer"}
                    </p>
                    <span className="shrink-0 text-[11px] font-medium text-slate-500 tabular-nums">
                      {item.likeCount ?? 0} likes
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    Priority {item.triagePriority ?? "—"}
                    {item.sentimentLabel ? ` · ${item.sentimentLabel}` : ""}
                    {themeLabel ? ` · ${themeLabel}` : ""}
                    {item.triageReason ? ` · ${item.triageReason}` : ""}
                  </p>
                </div>

                <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-slate-700">
                  {item.text}
                </p>

                <div className="flex items-center justify-end gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-full border-slate-200 px-3 text-xs"
                    disabled={loadingId === item.id}
                    onClick={() => draft(item.id)}
                  >
                    {loadingId === item.id ? "Drafting…" : "Draft"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-full border-slate-200 px-3 text-xs"
                    onClick={() => setStatus(item.id, "done")}
                  >
                    Done
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 rounded-full px-2.5 text-xs text-slate-500"
                    onClick={() => setStatus(item.id, "skipped")}
                  >
                    Skip
                  </Button>
                </div>

                {errorById[item.id] && (
                  <div className="space-y-1 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    <p>{errorById[item.id]}</p>
                    {/sign in|YouTube access|channel owner/i.test(
                      errorById[item.id],
                    ) && (
                      <button
                        type="button"
                        className="font-medium underline"
                        onClick={() =>
                          signIn("google", { callbackUrl: window.location.href })
                        }
                      >
                        Reconnect Google
                      </button>
                    )}
                  </div>
                )}

                {drafts[item.id] != null && (
                  <div className="space-y-2 rounded-2xl bg-[#F6F7FB] p-3">
                    <textarea
                      className="min-h-[64px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#7C5CFC] focus:outline-none"
                      value={drafts[item.id]}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        size="sm"
                        className="h-7 rounded-full bg-[#7C5CFC] px-3.5 text-xs text-white hover:bg-[#6B4AE8]"
                        disabled={
                          postingId === item.id || !drafts[item.id]?.trim()
                        }
                        onClick={() => replyOnYoutube(item.id)}
                      >
                        {postingId === item.id
                          ? "Posting…"
                          : postedId === item.id
                            ? "Posted"
                            : "Reply on YouTube"}
                      </Button>
                      <button
                        type="button"
                        className="text-xs font-medium text-[#7C5CFC] hover:underline"
                        onClick={() =>
                          navigator.clipboard.writeText(drafts[item.id] ?? "")
                        }
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        className="text-xs font-medium text-[#7C5CFC] hover:underline"
                        onClick={() => save(item.id)}
                      >
                        Save draft
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TriageInbox;
