"use client";

export interface NonStoryInfo {
  label: string;
  reason?: string | null;
  /** 1-based; null when unknown or when this is the story start */
  storyStart: number | null;
  onJump: () => void;
  onForce: () => void;
}

/** Shown instead of the Visualize button on pages that aren't part of the story. */
export function NonStoryNotice({ label, reason, storyStart, onJump, onForce }: NonStoryInfo) {
  return (
    <div className="flex flex-col items-end gap-1.5 text-right max-w-[260px]">
      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        No illustration · {label}
      </span>
      {reason && (
        <span className="font-mono text-[10px] text-muted-foreground/70 leading-relaxed">{reason}</span>
      )}
      <div className="flex items-center gap-3">
        {storyStart !== null && (
          <button
            type="button"
            onClick={onJump}
            className="font-mono text-[10px] uppercase tracking-widest text-primary hover:underline"
          >
            Go to story (p.{storyStart})
          </button>
        )}
        <button
          type="button"
          onClick={onForce}
          className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground underline underline-offset-2"
        >
          Illustrate anyway
        </button>
      </div>
    </div>
  );
}
