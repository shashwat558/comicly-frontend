export interface StyleLock {
  art_style: string;
  lighting: string;
  palette: string[];
  realism: string;
  seed_anchor: number;
  rendering_mode: string;
}

export interface BookListItem {
  id: string;
  title: string;
  author: string;
  total_pages: number;
  status: string;
  created_at: string;
}

export interface BookDetail extends BookListItem {
  style_lock: StyleLock | null;
  kind: string;
  has_source: boolean;
  story_start_page?: number | null;
}

export interface PageOut {
  page_no: number;
  text: string;
  tokens: number;
  pdf_page: number | null;
  kind?: PageKind | null;
  kind_reason?: string | null;
}

export type PageKind = "story" | "front_matter" | "contents" | "back_matter" | "blank";

export const PAGE_KIND_LABELS: Record<Exclude<PageKind, "story">, string> = {
  front_matter: "Front matter",
  contents: "Table of contents",
  back_matter: "Back matter",
  blank: "Blank page",
};

export interface FrameOut {
  page_no: number;
  image_url: string | null;
  status: string;
  seed: number | null;
  reader_out: Record<string, unknown> | null;
  director_out: Record<string, unknown> | null;
  quality?: string;
  drift_score?: number | null;
  critic_out?: Record<string, unknown> | null;
  panel_layout?: Record<string, unknown> | null;
  retry_count?: number;
  flagged?: boolean;
}

export interface CharacterOut {
  name: string;
  appearance: string;
  traits: string[];
  visual_anchors: string[];
  reference_image_url: string | null;
  sheet_image_url?: string | null;
  sheet_version?: number;
  first_page: number;
  last_seen_page: number;
}

export interface GenerateResponse {
  job_id: string | null;
  book_id: string;
  page_no: number;
  status: string;
  page_kind?: PageKind | null;
  reason?: string | null;
}

export interface AuthUser {
  id: string;
  email: string;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export type JobStage =
  | "queued"
  | "reading"
  | "directing"
  | "casting"
  | "drafting"
  | "critiquing"
  | "rendering"
  | "hero"
  | "saving"
  | "done"
  | "error"
  | "skipped";

export interface JobEvent {
  job_id: string;
  status: JobStage | string;
  progress: number;
  page_no?: number | null;
  image_url?: string | null;
  error?: string | null;
}
