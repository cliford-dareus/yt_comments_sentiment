export type ShowcaseChapterId =
  | "overview"
  | "sweep"
  | "extract"
  | "triage"
  | "workflow";

export interface ShowcaseComment {
  id: string;
  handle: string;
  initials: string;
  avatarBg: string;
  avatarInk: string;
  timestamp: string;
  text: string;
  likes: number;
  sentiment: "Positive" | "Neutral" | "Critical";
  sentimentTone: string;
  category: string;
  confidence: number;
  videoTitle: string;
  summary: string;
  suggestedAction: string;
  draftReply: string;
  status: "Needs reply" | "Resolved";
}

export interface ShowcaseChapter {
  id: ShowcaseChapterId;
  index: string;
  shortLabel: string;
  kicker: string;
  headlinePrimary: string;
  headlineSecondary: string;
  description: string;
}

export const SHOWCASE_CHAPTERS: ShowcaseChapter[] = [
  {
    id: "overview",
    index: "01",
    shortLabel: "Stream",
    kicker: "YouTube comment intelligence",
    headlinePrimary: "Every comment,",
    headlineSecondary: "understood on arrival.",
    description:
      "Comment.ai reads every thread as it lands, scores nuanced tone, groups recurring themes, and queues high-impact replies for creators.",
  },
  {
    id: "sweep",
    index: "02",
    shortLabel: "Signal",
    kicker: "From noise to clarity",
    headlinePrimary: "Comments in.",
    headlineSecondary: "Clear signal out.",
    description:
      "Raw feedback pours in across uploads and live streams. Structured sentiment, topics, and reply priorities emerge automatically.",
  },
  {
    id: "extract",
    index: "03",
    shortLabel: "Sentiment",
    kicker: "Per-comment analysis",
    headlinePrimary: "Reads the nuance,",
    headlineSecondary: "not just the likes.",
    description:
      "Inspect exact sentiment confidence, detected themes, and creator-ready context for every comment passing through the analyzer.",
  },
  {
    id: "triage",
    index: "04",
    shortLabel: "Triage",
    kicker: "Prioritized inbox",
    headlinePrimary: "Close your inbox",
    headlineSecondary: "in minutes.",
    description:
      "Filter urgent questions, audio flags, and top praise in one structured view. Draft on-brand replies and keep conversations moving.",
  },
  {
    id: "workflow",
    index: "05",
    shortLabel: "Workflow",
    kicker: "Connected outputs",
    headlinePrimary: "Feeds every tool",
    headlineSecondary: "creators rely on.",
    description:
      "Every analyzed video routes straight into your executive brief, theme clusters, reply drafts, channel scans, and grounded chat.",
  },
];

export const SHOWCASE_COMMENTS: ShowcaseComment[] = [
  {
    id: "c1",
    handle: "@maya.edits",
    initials: "ME",
    avatarBg: "#D1FAE5",
    avatarInk: "#047857",
    timestamp: "18m ago",
    text: "The color grading breakdown at 04:12 finally clicked for me. Best tutorial this year.",
    likes: 412,
    sentiment: "Positive",
    sentimentTone: "#18C98F",
    category: "Praise",
    confidence: 0.96,
    videoTitle: "Color Grading Workflow 2026",
    summary: "Strong praise referencing the 04:12 grading walkthrough chapter.",
    suggestedAction: "Heart & pin highlight",
    draftReply:
      "So glad that chapter clicked! Sharing the LUT node tree in next week's deep dive.",
    status: "Resolved",
  },
  {
    id: "c2",
    handle: "@kyleaudio",
    initials: "KA",
    avatarBg: "#FFE4DF",
    avatarInk: "#C83217",
    timestamp: "42m ago",
    text: "Small note: there's a faint mic hum around 08:30 on headphones. Still loved the pacing.",
    likes: 129,
    sentiment: "Critical",
    sentimentTone: "#FF5233",
    category: "Audio issue",
    confidence: 0.89,
    videoTitle: "Color Grading Workflow 2026",
    summary: "Constructive technical flag about low-level mic hum at 08:30.",
    suggestedAction: "Prioritize reply & audio check",
    draftReply:
      "Great ear—caught a ground loop on that desk setup. Fixed for the next upload!",
    status: "Needs reply",
  },
  {
    id: "c3",
    handle: "@linnea.vlogs",
    initials: "LV",
    avatarBg: "#E0F2FE",
    avatarInk: "#0369A1",
    timestamp: "1h ago",
    text: "Which monitor calibration profile did you use before exporting the timeline?",
    likes: 86,
    sentiment: "Neutral",
    sentimentTone: "#38BDF8",
    category: "Question",
    confidence: 0.93,
    videoTitle: "Color Grading Workflow 2026",
    summary: "Viewer asking for display calibration specs used in the export.",
    suggestedAction: "Reply with gear details",
    draftReply:
      "Rec.709 Gamma 2.4 calibrated with a Display P3 reference mode—linked in the description.",
    status: "Needs reply",
  },
  {
    id: "c4",
    handle: "@sorafilms",
    initials: "SF",
    avatarBg: "#FEF3C7",
    avatarInk: "#B45309",
    timestamp: "2h ago",
    text: "Could you share a downloadable checklist for the pre-shoot lighting setup next?",
    likes: 204,
    sentiment: "Positive",
    sentimentTone: "#F5A623",
    category: "Topic idea",
    confidence: 0.91,
    videoTitle: "Color Grading Workflow 2026",
    summary: "High-demand follow-up content request with 204 viewer upvotes.",
    suggestedAction: "Save to content roadmap",
    draftReply:
      "Adding a printable pre-shoot lighting sheet to the next studio video!",
    status: "Needs reply",
  },
  {
    id: "c5",
    handle: "@devon_builds",
    initials: "DB",
    avatarBg: "#D1FAE5",
    avatarInk: "#047857",
    timestamp: "3h ago",
    text: "Subscribing immediately. You explained exposure scopes in 90 seconds with zero fluff.",
    likes: 318,
    sentiment: "Positive",
    sentimentTone: "#18C98F",
    category: "Praise",
    confidence: 0.97,
    videoTitle: "Color Grading Workflow 2026",
    summary: "New subscriber conversion driven by concise pacing and clarity.",
    suggestedAction: "Acknowledge loyalty",
    draftReply:
      "Welcome to the channel, Devon—keeping every breakdown tight and practical!",
    status: "Resolved",
  },
  {
    id: "c6",
    handle: "@samir.tech",
    initials: "ST",
    avatarBg: "#E0F2FE",
    avatarInk: "#0369A1",
    timestamp: "4h ago",
    text: "Does this exact node order hold up well for Sony S-Log3 10-bit footage too?",
    likes: 64,
    sentiment: "Neutral",
    sentimentTone: "#38BDF8",
    category: "Question",
    confidence: 0.9,
    videoTitle: "Color Grading Workflow 2026",
    summary: "Technical compatibility question regarding Sony S-Log3 color space.",
    suggestedAction: "Answer technical thread",
    draftReply:
      "Yes! Swap the first CST input to S-Gamut3.Cine / S-Log3 and the rest stays identical.",
    status: "Needs reply",
  },
];

export interface WorkflowNodeSpec {
  id: string;
  code: string;
  label: string;
  meta: string;
  accent: string;
  softBg: string;
  leftPct: number;
  topPct: number;
  anchorSide: "left" | "right" | "top";
}

export const WORKFLOW_NODES: WorkflowNodeSpec[] = [
  {
    id: "brief",
    code: "SB",
    label: "Sentiment brief",
    meta: "Tone summary",
    accent: "#18C98F",
    softBg: "rgba(24, 201, 143, 0.14)",
    leftPct: 71,
    topPct: 18,
    anchorSide: "left",
  },
  {
    id: "clusters",
    code: "TC",
    label: "Theme clusters",
    meta: "Recurring topics",
    accent: "#FF5233",
    softBg: "rgba(255, 82, 51, 0.14)",
    leftPct: 78,
    topPct: 43,
    anchorSide: "left",
  },
  {
    id: "replies",
    code: "RA",
    label: "Reply assistant",
    meta: "On-brand drafts",
    accent: "#F5A623",
    softBg: "rgba(245, 166, 35, 0.14)",
    leftPct: 72,
    topPct: 68,
    anchorSide: "left",
  },
  {
    id: "chat",
    code: "GC",
    label: "Grounded chat",
    meta: "Quote-backed Q&A",
    accent: "#38BDF8",
    softBg: "rgba(56, 189, 248, 0.14)",
    leftPct: 24,
    topPct: 66,
    anchorSide: "right",
  },
  {
    id: "health",
    code: "CH",
    label: "Channel health",
    meta: "Cross-video trends",
    accent: "#E2E8F0",
    softBg: "rgba(226, 232, 240, 0.12)",
    leftPct: 44,
    topPct: 81,
    anchorSide: "top",
  },
];
