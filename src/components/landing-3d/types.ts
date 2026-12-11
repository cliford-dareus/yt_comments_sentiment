export type ShowcaseMode = "core" | "clusters" | "triage";

export type FinishPreset = "studio" | "obsidian" | "violet";

export interface InspectablePart {
  id: string;
  label: string;
  category: string;
  metric: string;
  summary: string;
  target: [number, number, number];
  cameraOffset: [number, number, number];
}

export const MODE_METADATA: Record<
  ShowcaseMode,
  {
    label: string;
    title: string;
    metric: string;
    summary: string;
    target: [number, number, number];
    cameraPos: [number, number, number];
  }
> = {
  core: {
    label: "Sentiment Core",
    title: "Per-Comment Sentiment Prism",
    metric: "84.6% positive tone",
    summary:
      "Scores every comment into positive, neutral, and critical signals with confidence weighting.",
    target: [0, 1.35, 0],
    cameraPos: [4.6, 3.1, 5.2],
  },
  clusters: {
    label: "Theme Clusters",
    title: "Topic & Request Orbit",
    metric: "48 active clusters",
    summary:
      "Groups recurring questions, praise, and feature requests into weighted audience rings.",
    target: [0, 1.55, 0],
    cameraPos: [3.2, 4.35, 5.6],
  },
  triage: {
    label: "Reply Triage",
    title: "Creator Priority Collector",
    metric: "14 replies queued",
    summary:
      "Surfaces high-impact questions and cooling sentiment threads for fast creator follow-up.",
    target: [0, 2.05, 0],
    cameraPos: [-4.4, 3.3, 4.9],
  },
};

export const FINISH_PRESETS: Record<
  FinishPreset,
  {
    label: string;
    swatch: string;
    horizonHex: string;
  }
> = {
  studio: {
    label: "Studio Alloy",
    swatch: "#E2E8F0",
    horizonHex: "#EDF0F7",
  },
  obsidian: {
    label: "Obsidian Slate",
    swatch: "#1E293B",
    horizonHex: "#E8ECF4",
  },
  violet: {
    label: "Violet Anodized",
    swatch: "#7C5CFC",
    horizonHex: "#EEF0FA",
  },
};
