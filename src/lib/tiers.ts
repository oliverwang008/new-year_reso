import type { Plan, WindowId } from "./types";

export interface TierLimits {
  maxResolutions: number;
  windows: WindowId[];
  themes: ("night" | "paper")[];
  canExport: boolean;
  canShare: boolean;
  label: string;
}

export const TIERS: Record<Plan, TierLimits> = {
  free: {
    maxResolutions: 3,
    windows: ["7", "30"],
    themes: ["night"],
    canExport: false,
    canShare: false,
    label: "Free",
  },
  pro: {
    maxResolutions: 5,
    windows: ["7", "30", "365", "all"],
    themes: ["night", "paper"],
    canExport: true,
    canShare: true,
    label: "Pro",
  },
};

/** Human-readable list of what Pro unlocks, for the upgrade card. */
export const PRO_PERKS = [
  "Up to 5 active resolutions (Free allows 3)",
  "Full-year & all-time progress views",
  "Day theme as well as Night",
  "Export your data any time",
  "Shareable year-in-review card",
];
