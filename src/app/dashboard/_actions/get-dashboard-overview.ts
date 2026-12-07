"use server";

import { db } from "@/lib/db";
import {
  $channelScans,
  $chats,
  $comments,
  $message,
} from "@/lib/db/schema";
import { computeHealthScore } from "@/lib/health-score";
import { desc, eq, inArray } from "drizzle-orm";

export type DashboardProjectMetric = {
  id: string;
  title: string;
  videoId: string | null;
  totalComments: number;
  positivePct: number;
  negativePct: number;
  neutralPct: number;
  healthScore: number | null;
  openTriage: number;
};

export type DashboardChannelScan = {
  id: string;
  channelTitle: string | null;
  channelInput: string;
  status: string;
  videoCount: number | null;
};

export type DashboardOverviewData = {
  projects: DashboardProjectMetric[];
  channelScans: DashboardChannelScan[];
  summary: {
    projectCount: number;
    totalComments: number;
    avgHealthScore: number | null;
    avgPositivePct: number;
    openTriageCount: number;
    aiQueriesCount: number;
  };
};

function cleanProjectTitle(fileName: string | null, videoId: string | null) {
  if (!fileName) return videoId ? `Video ${videoId}` : "Untitled project";
  return fileName
    .replace(/^csv-files\//, "")
    .replace(/_\d+\.csv$/i, "")
    .replace(/\.csv$/i, "") || "Untitled project";
}

export async function getDashboardOverview(
  userId: string,
): Promise<DashboardOverviewData> {
  try {
    const [chats, channelScans] = await Promise.all([
      db
        .select({
          id: $chats.id,
          fileName: $chats.fileName,
          videoId: $chats.videoId,
        })
        .from($chats)
        .where(eq($chats.userId, userId))
        .limit(12),
      db
        .select({
          id: $channelScans.id,
          channelTitle: $channelScans.channelTitle,
          channelInput: $channelScans.channelInput,
          status: $channelScans.status,
          videoCount: $channelScans.videoCount,
        })
        .from($channelScans)
        .where(eq($channelScans.userId, userId))
        .orderBy(desc($channelScans.createdAt))
        .limit(4),
    ]);

    if (!chats.length) {
      return {
        projects: [],
        channelScans,
        summary: {
          projectCount: 0,
          totalComments: 0,
          avgHealthScore: null,
          avgPositivePct: 0,
          openTriageCount: 0,
          aiQueriesCount: 0,
        },
      };
    }

    const chatIds = chats.map((c) => c.id);

    const [commentRows, messageRows] = await Promise.all([
      db
        .select({
          chatId: $comments.chatId,
          sentimentLabel: $comments.sentimentLabel,
          likeCount: $comments.likeCount,
          triageStatus: $comments.triageStatus,
        })
        .from($comments)
        .where(inArray($comments.chatId, chatIds)),
      db
        .select({
          id: $message.id,
          role: $message.role,
        })
        .from($message)
        .where(inArray($message.chatId, chatIds)),
    ]);

    const byChat = new Map<
      string,
      {
        total: number;
        positive: number;
        negative: number;
        neutral: number;
        unlabeled: number;
        positiveLikes: number;
        negativeLikes: number;
        neutralLikes: number;
        openTriage: number;
      }
    >();

    for (const row of commentRows) {
      const bucket = byChat.get(row.chatId) ?? {
        total: 0,
        positive: 0,
        negative: 0,
        neutral: 0,
        unlabeled: 0,
        positiveLikes: 0,
        negativeLikes: 0,
        neutralLikes: 0,
        openTriage: 0,
      };
      bucket.total += 1;
      const likes = row.likeCount ?? 0;
      if (row.sentimentLabel === "positive") {
        bucket.positive += 1;
        bucket.positiveLikes += likes;
      } else if (row.sentimentLabel === "negative") {
        bucket.negative += 1;
        bucket.negativeLikes += likes;
      } else if (row.sentimentLabel === "neutral") {
        bucket.neutral += 1;
        bucket.neutralLikes += likes;
      } else {
        bucket.unlabeled += 1;
      }
      if (row.triageStatus === "open" || row.triageStatus === "drafted") {
        bucket.openTriage += 1;
      }
      byChat.set(row.chatId, bucket);
    }

    const projects: DashboardProjectMetric[] = chats.map((chat) => {
      const b = byChat.get(chat.id);
      const total = b?.total ?? 0;
      const labeled = b ? b.positive + b.negative + b.neutral : 0;
      const positivePct =
        labeled > 0 && b ? Math.round((b.positive / labeled) * 100) : 0;
      const negativePct =
        labeled > 0 && b ? Math.round((b.negative / labeled) * 100) : 0;
      const neutralPct =
        labeled > 0 ? Math.max(0, 100 - positivePct - negativePct) : 0;
      const health = b ? computeHealthScore(b) : null;

      return {
        id: chat.id,
        title: cleanProjectTitle(chat.fileName, chat.videoId),
        videoId: chat.videoId,
        totalComments: total,
        positivePct,
        negativePct,
        neutralPct,
        healthScore: health?.score ?? null,
        openTriage: b?.openTriage ?? 0,
      };
    });

    const totalComments = projects.reduce((acc, p) => acc + p.totalComments, 0);
    const openTriageCount = projects.reduce((acc, p) => acc + p.openTriage, 0);
    const healthScores = projects
      .map((p) => p.healthScore)
      .filter((s): s is number => s != null);
    const avgHealthScore = healthScores.length
      ? Math.round(
          healthScores.reduce((a, b) => a + b, 0) / healthScores.length,
        )
      : null;

    const posWithData = projects.filter((p) => p.totalComments > 0);
    const avgPositivePct = posWithData.length
      ? Math.round(
          posWithData.reduce((a, b) => a + b.positivePct, 0) /
            posWithData.length,
        )
      : 0;

    const aiQueriesCount = messageRows.filter((m) => m.role === "user").length;

    return {
      projects,
      channelScans,
      summary: {
        projectCount: projects.length,
        totalComments,
        avgHealthScore,
        avgPositivePct,
        openTriageCount,
        aiQueriesCount,
      },
    };
  } catch (err) {
    console.error("getDashboardOverview failed:", err);
    return {
      projects: [],
      channelScans: [],
      summary: {
        projectCount: 0,
        totalComments: 0,
        avgHealthScore: null,
        avgPositivePct: 0,
        openTriageCount: 0,
        aiQueriesCount: 0,
      },
    };
  }
}
