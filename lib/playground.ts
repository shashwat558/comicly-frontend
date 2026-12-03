"use client";

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export type PlayStage =
  | "queued"
  | "reading"
  | "directing"
  | "casting"
  | "drafting"
  | "critiquing"
  | "hero"
  | "saving"
  | "done"
  | "error";

export interface PlayEvent {
  job_id: string;
  status: PlayStage | string;
  progress: number;
  page_no?: number | null;
  image_url?: string | null;
  error?: string | null;
  critic_out?: {
    identity_match?: number;
    style_match?: number;
    prompt_match?: number;
    passed?: boolean;
    fix_notes?: string;
  } | null;
  reader_out?: {
    entities?: string[];
    resolved_characters?: string[];
    summary?: string;
    scene?: string;
  } | null;
}

export interface PlayKick {
  text: string;
  style: string;
  lighting: string;
  panels: number;
}

export async function kickPlayground(body: PlayKick): Promise<{ job_id: string }> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/v1/playground/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: body.text,
        style: body.style,
        lighting: body.lighting,
        panels: body.panels,
      }),
    });
  } catch {
    throw new PlayError(0, "Backend unreachable. Is the API running?");
  }
  if (!res.ok) {
    let message = res.statusText;
    try {
      const parsed = await res.json();
      message = parsed.detail ?? message;
    } catch {
      /* ignore */
    }
    throw new PlayError(res.status, message);
  }
  return (await res.json()) as { job_id: string };
}

export async function pollPlayground(jobId: string): Promise<PlayEvent> {
  const res = await fetch(`${BASE}/api/v1/playground/jobs/${jobId}`);
  if (!res.ok) throw new PlayError(res.status, "Job not found");
  return (await res.json()) as PlayEvent;
}

export function subscribePlayground(
  jobId: string,
  onEvent: (ev: PlayEvent) => void,
  onStreamError: () => void,
): () => void {
  const es = new EventSource(`${BASE}/api/v1/playground/jobs/${jobId}/stream`);
  const handler = (e: MessageEvent) => {
    try {
      onEvent(JSON.parse(e.data) as PlayEvent);
    } catch {
      /* ignore malformed events */
    }
  };
  es.addEventListener("progress", handler as EventListener);
  es.onerror = () => {
    es.close();
    onStreamError();
  };
  return () => es.close();
}

export class PlayError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
