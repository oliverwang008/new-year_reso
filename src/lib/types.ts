export type Plan = "free" | "pro";

export interface Profile {
  id: string;
  plan: Plan;
  created_at?: string;
}

export interface Resolution {
  id: string;
  user_id: string;
  title: string;
  category: string;
  keystone: string;
  cue: string | null;
  created: string; // YYYY-MM-DD
  archived: boolean;
  created_at?: string;
}

/** Resolution enriched with its check-in day strings (client-side shape). */
export interface ResolutionWithCheckIns extends Resolution {
  checkIns: string[]; // YYYY-MM-DD, sorted ascending
}

export interface Letter {
  id?: string;
  user_id: string;
  body: string;
  sealed_until: string | null;
  created_at?: string;
}

export type TabId = "today" | "progress" | "reflect";
export type WindowId = "7" | "30" | "365" | "all";
