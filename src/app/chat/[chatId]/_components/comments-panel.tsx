"use client";

import { useMemo, useState } from "react";
import {
  draftReplyToComment,
  saveReplyDraft,
  type ReplyTone,
} from "../_actions/draft-reply";
import { postYoutubeReply } from "../_actions/post-youtube-reply";
import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";
import { Search } from "lucide-react";

type Comment = {
  id: string;
  text: string;
  authorDisplayName: string | null;
  likeCount: number | null;
  publishedAt: Date | string | null;
  sentimentLabel: "positive" | "negative" | "neutral" | null;
  sentimentScore: number | null;
  replyDraft?: string | null;
};

type Filter = "all" | "positive" | "negative" | "neutral";

type Props = {
  chatId: string;
  comments: Comment[];
};

const TONES: { value: ReplyTone; label: string }[] = [
  { value: "friendly", label: "Friendly" },
  { value: "professional", label: "Professional" },
  { value: "playful", label: "Playful" },
  { value: "apologetic", label: "Apologetic" },
];

const CommentsPanel = ({ chatId, comments }: Props) => {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [tone, setTone] = useState<ReplyTone>("friendly");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [variantsById, setVariantsById] = useState<Record<string, string[]>>(
    {},
  );
  const [selectedVariant, setSelectedVariant] = useState<
    Record<string, number>
  >({});
  const [draftText, setDraftText] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const c of comments) {
      if (c.replyDraft) initial[c.id] = c.replyDraft;
    }
    return initial;
  });
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [postingId, setPostingId] = useState<string | null>(null);
  const [postedId, setPostedId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return comments.filter((c) => {
      if (filter !== "all" && c.sentimentLabel !== filter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          c.text.toLowerCase().includes(q) ||
          (c.authorDisplayName?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [comments, filter, query]);

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "positive", label: "Positive" },
    { key: "negative", label: "Negative" },
    { key: "neutral", label: "Neutral" },
  ];

  const handleDraft = async (commentId: string) => {
    setLoadingId(commentId);
    setErrorById((prev) => {
      const next = { ...prev };
      delete next[commentId];
      return next;
    });
    setActiveId(commentId);

    const result = await draftReplyToComment({
      chatId,
      commentId,
      tone,
    });

    setLoadingId(null);

    if (result.error || !result.variants?.length) {
      setErrorById((prev) => ({
        ...prev,
        [commentId]: result.error ?? "Failed to draft reply",
      }));
      return;
    }

    setVariantsById((prev) => ({ ...prev, [commentId]: result.variants! }));
    setSelectedVariant((prev) => ({ ...prev, [commentId]: 0 }));
    setDraftText((prev) => ({
      ...prev,
      [commentId]: result.variants![0],
    }));
  };

  const pickVariant = (commentId: string, index: number) => {
    const variants = variantsById[commentId];
    if (!variants?.[index]) return;
    setSelectedVariant((prev) => ({ ...prev, [commentId]: index }));
    setDraftText((prev) => ({ ...prev, [commentId]: variants[index] }));
  };

  const handleCopy = async (commentId: string) => {
    const text = draftText[commentId];
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(commentId);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setErrorById((prev) => ({
        ...prev,
        [commentId]: "Could not copy to clipboard",
      }));
    }
  };

  const handleSave = async (commentId: string) => {
    const text = draftText[commentId]?.trim();
    if (!text) return;

    setSavingId(commentId);
    const result = await saveReplyDraft({
      chatId,
      commentId,
      draft: text,
    });
    setSavingId(null);

    if (result.error) {
      setErrorById((prev) => ({
        ...prev,
        [commentId]: result.error!,
      }));
      return;
    }

    setSavedId(commentId);
    setTimeout(() => setSavedId(null), 1500);
  };

  const handleReplyOnYoutube = async (commentId: string) => {
    const text = draftText[commentId]?.trim();
    if (!text) return;

    setPostingId(commentId);
    setErrorById((prev) => {
      const next = { ...prev };
      delete next[commentId];
      return next;
    });

    const result = await postYoutubeReply({
      chatId,
      commentId,
      text,
    });

    setPostingId(null);

    if (result.error) {
      setErrorById((prev) => ({
        ...prev,
        [commentId]: result.error!,
      }));
      return;
    }

    setPostedId(commentId);
    setTimeout(() => setPostedId(null), 2500);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Comments</h2>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {filtered.length} / {comments.length}
        </span>
      </div>

      <div className="relative mb-2.5">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
        <input
          className="w-full rounded-full bg-[#F6F7FB] py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 ring-1 ring-slate-200/70 focus:bg-white focus:ring-[#7C5CFC] focus:outline-none"
          placeholder="Search comments…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="mb-2 flex flex-wrap gap-1">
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

      <div className="mb-3 flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-3">
        <span className="text-[11px] font-medium text-slate-500">Tone:</span>
        {TONES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTone(t.value)}
            className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
              tone === t.value
                ? "bg-[#7C5CFC] text-white"
                : "bg-[#F4F5F9] text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="flex h-36 items-center justify-center text-center">
            <p className="text-xs text-slate-500">No comments match.</p>
          </div>
        ) : (
          filtered.map((c) => {
            const sentimentColor =
              c.sentimentLabel === "positive"
                ? "text-emerald-600"
                : c.sentimentLabel === "negative"
                  ? "text-rose-600"
                  : "text-slate-500";

            return (
              <div
                key={c.id}
                className={`space-y-2 py-3.5 first:pt-1 last:pb-1 text-sm ${
                  activeId === c.id ? "bg-[#FAF9FF] -mx-2 px-2 rounded-xl" : ""
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold text-slate-900">
                    {c.authorDisplayName ?? "Unknown"}
                  </span>
                  <span className="shrink-0 text-[11px] font-medium tabular-nums">
                    {c.sentimentLabel && (
                      <span className={`capitalize ${sentimentColor}`}>
                        {c.sentimentLabel}
                      </span>
                    )}
                    {c.replyDraft ? " · Saved draft" : ""}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-slate-700">
                  {c.text}
                </p>

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span>
                    {c.likeCount ?? 0} likes
                    {c.sentimentScore != null
                      ? ` · ${c.sentimentScore}% confidence`
                      : ""}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-full border-slate-200 px-3 text-xs"
                    disabled={loadingId === c.id}
                    onClick={() => handleDraft(c.id)}
                  >
                    {loadingId === c.id
                      ? "Drafting…"
                      : draftText[c.id] || variantsById[c.id]
                        ? "New drafts"
                        : "Draft replies"}
                  </Button>
                </div>

                {errorById[c.id] && (
                  <div className="space-y-1 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    <p>{errorById[c.id]}</p>
                    {/sign in|YouTube access|channel owner/i.test(
                      errorById[c.id],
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

                {(draftText[c.id] || variantsById[c.id]) && (
                  <div className="space-y-2 rounded-2xl bg-[#F6F7FB] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#7C5CFC]">
                        Reply draft
                      </span>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          className="text-xs font-medium text-[#7C5CFC] hover:underline"
                          onClick={() => handleCopy(c.id)}
                        >
                          {copiedId === c.id ? "Copied" : "Copy"}
                        </button>
                        <button
                          type="button"
                          className="text-xs font-medium text-[#7C5CFC] hover:underline disabled:opacity-50"
                          disabled={savingId === c.id || !draftText[c.id]?.trim()}
                          onClick={() => handleSave(c.id)}
                        >
                          {savingId === c.id
                            ? "Saving…"
                            : savedId === c.id
                              ? "Saved"
                              : "Save"}
                        </button>
                      </div>
                    </div>

                    {variantsById[c.id]?.length > 1 && (
                      <div className="flex flex-wrap gap-1">
                        {variantsById[c.id].map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => pickVariant(c.id, i)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              (selectedVariant[c.id] ?? 0) === i
                                ? "bg-[#7C5CFC] text-white"
                                : "bg-white text-slate-600 ring-1 ring-slate-200/70"
                            }`}
                          >
                            Option {i + 1}
                          </button>
                        ))}
                      </div>
                    )}

                    <textarea
                      className="min-h-[70px] w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#7C5CFC] focus:outline-none"
                      value={draftText[c.id] ?? ""}
                      onChange={(e) =>
                        setDraftText((prev) => ({
                          ...prev,
                          [c.id]: e.target.value,
                        }))
                      }
                    />

                    <Button
                      type="button"
                      size="sm"
                      className="h-7 w-full rounded-full bg-[#7C5CFC] px-3.5 text-xs text-white hover:bg-[#6B4AE8] sm:w-auto"
                      disabled={postingId === c.id || !draftText[c.id]?.trim()}
                      onClick={() => handleReplyOnYoutube(c.id)}
                    >
                      {postingId === c.id
                        ? "Posting…"
                        : postedId === c.id
                          ? "Posted"
                          : "Reply on YouTube"}
                    </Button>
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

export default CommentsPanel;
