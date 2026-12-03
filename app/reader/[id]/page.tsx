"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ReaderTextPane } from "@/components/reader/ReaderTextPane";
import { ReaderVisualPane } from "@/components/reader/ReaderVisualPane";
import { getBook, getFrame, getSourceUrl, listPages } from "@/lib/api-client";
import { ApiError } from "@/lib/api-client";
import { PAGE_KIND_LABELS, type BookDetail, type FrameOut, type PageOut } from "@/lib/comicly-types";
import type { NonStoryInfo } from "@/components/reader/NonStoryNotice";
import { useGeneration } from "@/lib/use-generation";

const PAGE_SIZE = 100;

// pdf.js touches `window` at import time, so the PDF pane is client-only.
const PdfPane = dynamic(
  () => import("@/components/reader/PdfPane").then((m) => m.PdfPane),
  { ssr: false },
);

export const STAGE_LABELS: Record<string, string> = {
  queued: "Queued…",
  reading: "Reading page…",
  directing: "Directing scene…",
  casting: "Casting characters…",
  drafting: "Drafting frame…",
  critiquing: "Critiquing draft…",
  rendering: "Rendering frame…",
  hero: "Hero pass…",
  saving: "Saving…",
  done: "Done",
  error: "Failed",
  skipped: "Not part of the story",
  idle: "Idle",
};

export default function ReaderPage() {
  const params = useParams();
  const bookId = params.id as string;

  const [book, setBook] = useState<BookDetail | null>(null);
  const [pages, setPages] = useState<PageOut[]>([]);
  const [frames, setFrames] = useState<Record<number, string>>({});
  const [frameMeta, setFrameMeta] = useState<Record<number, FrameOut>>({});
  const [qualitySel, setQualitySel] = useState<"draft" | "pro" | "auto">("auto");
  const [panelsSel, setPanelsSel] = useState(1);
  const [currentPage, setCurrentPage] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const gen = useGeneration();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const detail = await getBook(bookId);
        if (cancelled) return;
        setBook(detail);
        const all: PageOut[] = [];
        const total = detail.total_pages;
        for (let p = 1; p <= Math.ceil(total / PAGE_SIZE); p++) {
          const chunk = await listPages(bookId, p, PAGE_SIZE);
          if (cancelled) return;
          all.push(...chunk);
        }
        if (cancelled) return;
        setPages(all);
        if (detail.kind === "pdf" && detail.has_source) {
          try {
            const url = await getSourceUrl(bookId);
            if (!cancelled) setSourceUrl(url);
          } catch {
            // no source, falls back to text pane below
          }
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(
            e instanceof ApiError && e.status === 404
              ? "Book not found. It may have been deleted."
              : e instanceof Error ? e.message : "Failed to load book.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bookId]);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  const loadCachedFrame = useCallback(
    async (pageNo: number) => {
      if (frames[pageNo]) return;
      try {
        const f = await getFrame(bookId, pageNo);
        setFrameMeta((prev) => ({ ...prev, [pageNo]: f }));
        if (f.image_url) setFrames((prev) => ({ ...prev, [pageNo]: f.image_url as string }));
      } catch {
        // 404 = not generated yet, anything else we also ignore here
      }
    },
    [bookId, frames],
  );

  useEffect(() => {
    if (pages.length > 0) loadCachedFrame(currentPage + 1);
  }, [currentPage, pages.length, loadCachedFrame]);

  useEffect(() => {
    if (gen.imageUrl) {
      const pageNo = currentPage + 1;
      setFrames((prev) => (prev[pageNo] ? prev : { ...prev, [pageNo]: gen.imageUrl as string }));
    }
  }, [gen.imageUrl, currentPage]);

  useEffect(() => {
    if (gen.status !== "done") return;
    const pageNo = currentPage + 1;
    setFrames((prev) => {
      if (gen.imageUrl) return { ...prev, [pageNo]: gen.imageUrl as string };
      return prev;
    });
    getFrame(bookId, pageNo)
      .then((f) => setFrameMeta((prev) => ({ ...prev, [pageNo]: f })))
      .catch(() => {});
  }, [gen.status, gen.imageUrl, bookId, currentPage]);

  const handleNext = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage((c) => c + 1);
      gen.reset();
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage((c) => c - 1);
      gen.reset();
    }
  };

  const handleVisualize = () => {
    // If a frame already exists for this page, re-running means the user
    // wants a fresh render (different panels/quality or a re-roll), so force.
    gen.run(bookId, currentPage + 1, {
      quality: qualitySel,
      panels: panelsSel,
      force: !!frames[currentPage + 1],
    });
  };

  const handleEnhance = () => {
    gen.enhance(bookId, currentPage + 1);
  };

  if (loading) {
    return (
      <div className="h-screen w-full bg-background text-foreground flex items-center justify-center font-mono text-sm text-muted-foreground animate-pulse">
        Loading book…
      </div>
    );
  }

  if (loadError || pages.length === 0) {
    return (
      <div className="h-screen w-full bg-background text-foreground flex flex-col items-center justify-center gap-4">
        <p className="font-mono text-sm text-muted-foreground">{loadError ?? "This book has no readable text."}</p>
        <Link href="/reader" className="font-mono text-xs uppercase tracking-widest underline underline-offset-4">
          Back to library
        </Link>
      </div>
    );
  }

  const pageNo = currentPage + 1;
  const currentImage = gen.imageUrl ?? frames[pageNo] ?? null;
  const busy =
    gen.status !== "idle" && gen.status !== "done" && gen.status !== "error" && gen.status !== "skipped";
  const meta = frameMeta[pageNo] ?? null;
  const showPdf = book?.kind === "pdf" && !!sourceUrl;
  const pdfPage = pages[currentPage]?.pdf_page ?? pageNo;

  const pageKind = pages[currentPage]?.kind ?? null;
  const storyStart = book?.story_start_page ?? null;
  const isNonStory = (!!pageKind && pageKind !== "story") || gen.status === "skipped";
  const nonStory: NonStoryInfo | null = isNonStory
    ? {
        label:
          pageKind && pageKind !== "story" ? PAGE_KIND_LABELS[pageKind] : "Not part of the story",
        reason: pages[currentPage]?.kind_reason ?? (gen.status === "skipped" ? gen.error : null),
        storyStart: storyStart && storyStart !== pageNo ? storyStart : null,
        onJump: () => {
          if (storyStart) {
            setCurrentPage(Math.min(Math.max(storyStart - 1, 0), pages.length - 1));
            gen.reset();
          }
        },
        onForce: () =>
          gen.run(bookId, pageNo, { quality: qualitySel, panels: panelsSel, force: true }),
      }
    : null;

  return (
    <div className="h-screen w-full bg-background text-foreground flex overflow-hidden font-sans selection:bg-primary/20">

      <div className="fixed inset-0 bg-grid-pattern opacity-5 pointer-events-none z-0" />

      {showPdf ? (
        <PdfPane
          fileUrl={sourceUrl as string}
          pdfPage={pdfPage}
          currentSegment={pageNo}
          totalSegments={pages.length}
          isProcessing={busy}
          currentImage={currentImage}
          genError={gen.status === "error" ? gen.error : null}
          bookTitle={book?.title}
          onPrev={handlePrev}
          onNext={handleNext}
          onVisualize={handleVisualize}
          nonStory={nonStory}
        />
      ) : (
        <ReaderTextPane
          pages={pages.map((p) => p.text)}
          currentPage={currentPage}
          isProcessing={busy}
          currentImage={currentImage}
          genError={gen.status === "error" ? gen.error : null}
          bookTitle={book?.title}
          onPrev={handlePrev}
          onNext={handleNext}
          onVisualize={handleVisualize}
          nonStory={nonStory}
        />
      )}

      <ReaderVisualPane
        currentImage={currentImage}
        isProcessing={busy}
        progress={gen.progress}
        stageLabel={STAGE_LABELS[gen.status] ?? gen.status}
        currentPageText={pages[currentPage]?.text ?? ""}
        quality={meta?.quality ?? null}
        driftScore={meta?.drift_score ?? null}
        flagged={meta?.flagged ?? false}
        panelCount={
          typeof meta?.panel_layout?.panel_count === "number"
            ? (meta.panel_layout.panel_count as number)
            : null
        }
        qualitySel={qualitySel}
        onQualityChange={setQualitySel}
        panelsSel={panelsSel}
        onPanelsChange={setPanelsSel}
        canEnhance={!!frames[pageNo] && !busy && (meta?.quality ?? "draft") !== "pro"}
        onEnhance={handleEnhance}
      />

    </div>
  );
}
