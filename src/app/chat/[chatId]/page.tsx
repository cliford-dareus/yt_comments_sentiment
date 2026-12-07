import { db } from "@/lib/db";
import { $chats, $sentiment } from "@/lib/db/schema";
import { getUser } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import ChatComponent from "./_components/chat-component";
import RightRail from "./_components/right-rail";
import InsightsDashboard from "./_components/insights-dashboard";
import { getChatMessages } from "./_actions/get-chat-message";
import { getCommentsForChat } from "./_actions/get-comments-for-chat";
import {
  getThemeClusters,
  getTriageInbox,
} from "@/lib/themes-and-triage";

function cleanTitle(fileName: string | null, videoId: string | null) {
  if (!fileName) return videoId ? `Video ${videoId}` : "Untitled project";
  return (
    fileName
      .replace(/^csv-files\//, "")
      .replace(/_\d+\.csv$/i, "")
      .replace(/\.csv$/i, "") || "Untitled project"
  );
}

const Chat = async ({ params }: { params: { chatId: string } }) => {
  const user = await getUser();

  if (!user) {
    return redirect("/auth");
  }

  const chat = await db
    .select()
    .from($chats)
    .where(eq($chats.id, params.chatId));

  if (!chat.length) {
    return redirect("/dashboard");
  }

  if (chat[0].userId !== user.id) {
    return redirect("/dashboard");
  }

  const [sentimentRows, initialMessages, { comments, stats }, clusters, triage] =
    await Promise.all([
      db
        .select()
        .from($sentiment)
        .where(eq($sentiment.chatId, chat[0].id))
        .limit(1),
      getChatMessages(chat[0].id),
      getCommentsForChat(chat[0].id),
      getThemeClusters(chat[0].id),
      getTriageInbox(chat[0].id),
    ]);

  const sentiment = sentimentRows[0] ?? null;
  const title = cleanTitle(chat[0].fileName, chat[0].videoId);

  const samples = comments.slice(0, 40).map((c) => ({
    id: c.id,
    text: c.text,
    authorDisplayName: c.authorDisplayName,
    likeCount: c.likeCount,
    sentimentLabel: c.sentimentLabel,
  }));

  const clusterRows = clusters.map((c) => ({
    id: c.id,
    themeKey: c.themeKey,
    label: c.label,
    polarity: c.polarity,
    commentCount: c.commentCount,
    likeWeight: c.likeWeight,
    summary: c.summary,
  }));

  return (
    <div className="mx-auto flex max-w-[1380px] flex-col px-4 py-5 sm:px-6 lg:px-8">
      {/* Workspace Header Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Link
              href="/chat"
              className="inline-flex items-center gap-1 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Projects
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-slate-700">{title}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="truncate text-2xl font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
            {stats && stats.total > 0 && (
              <p className="text-xs text-slate-500 tabular-nums">
                {stats.total} comments · {stats.positivePct}% positive
                {stats.health ? ` · Health ${stats.health.score}/100` : ""}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {chat[0].videoId && (
            <a
              href={`https://www.youtube.com/watch?v=${chat[0].videoId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-xs font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/70 transition hover:bg-slate-50 hover:text-slate-900"
            >
              Watch on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* 3-Column Studio Workspace */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:h-[calc(100vh-168px)] lg:min-h-[600px] lg:grid-cols-[360px_minmax(0,1fr)_380px]">
        {/* Left: Health Arc, Sentiment & Explorer */}
        <div className="min-h-0 overflow-y-auto pr-0.5">
          <InsightsDashboard
            chatId={chat[0].id}
            stats={stats}
            summary={sentiment?.content ?? null}
            samples={samples}
            videoId={chat[0].videoId}
            themeClusters={clusterRows}
          />
        </div>

        {/* Center: AI Chat */}
        <div className="min-h-[520px] lg:min-h-0">
          <ChatComponent
            chatId={chat[0].id}
            initialMessages={initialMessages}
          />
        </div>

        {/* Right: Triage & All Comments */}
        <div className="min-h-[520px] lg:min-h-0">
          <RightRail
            chatId={chat[0].id}
            comments={comments}
            triageItems={triage}
          />
        </div>
      </div>
    </div>
  );
};

export default Chat;
