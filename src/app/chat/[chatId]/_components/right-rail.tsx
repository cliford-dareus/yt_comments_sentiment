"use client";

import { useState } from "react";
import CommentsPanel from "./comments-panel";
import TriageInbox, { type TriageItem } from "./triage-inbox";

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

type Props = {
  chatId: string;
  comments: Comment[];
  triageItems: TriageItem[];
};

const RightRail = ({ chatId, comments, triageItems }: Props) => {
  const [tab, setTab] = useState<"triage" | "all">("triage");

  const openCount = triageItems.filter(
    (i) => i.triageStatus === "open" || i.triageStatus === "drafted",
  ).length;

  return (
    <div className="flex h-full min-h-0 flex-col rounded-[22px] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
      <div className="mb-4 flex shrink-0 items-center gap-1 rounded-full bg-[#F4F5F9] p-1">
        <button
          type="button"
          onClick={() => setTab("triage")}
          className={`flex-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            tab === "triage"
              ? "bg-[#7C5CFC] text-white shadow-[0_4px_12px_-2px_rgba(124,92,252,0.4)]"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Triage{openCount ? ` (${openCount})` : ""}
        </button>
        <button
          type="button"
          onClick={() => setTab("all")}
          className={`flex-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            tab === "all"
              ? "bg-[#7C5CFC] text-white shadow-[0_4px_12px_-2px_rgba(124,92,252,0.4)]"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          All Comments ({comments.length})
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        {tab === "triage" ? (
          <TriageInbox chatId={chatId} items={triageItems} />
        ) : (
          <CommentsPanel chatId={chatId} comments={comments} />
        )}
      </div>
    </div>
  );
};

export default RightRail;
