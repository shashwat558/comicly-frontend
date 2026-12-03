"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MarketingShell } from "@/components/marketing/site-shell";

const STAGES = [
    {
        no: "01", name: "reader", model: "Gemini Flash · structured output",
        line: "Resolves the page first",
        body: "Every page is processed alongside the running story summary, cast of characters, and relationship map. The reader resolves pronouns, names recurring characters, and extracts a scene brief — this is the only stage that reads text.",
    },
    {
        no: "02", name: "director", model: "Gemini Flash · structured output",
        line: "Plans the shot list",
        body: "Converts the brief into a shot list: how many panels, which camera, what each panel must contain, which characters appear. It also freezes the deterministic seed for the page.",
    },
    {
        no: "03", name: "bible", model: "page 1 only",
        line: "Locks the era and look",
        body: "On the very first page the style bible locks the art style, lighting, palette, and rendering mode for the entire book — every later page inherits this. It also mints a style reference image that gets injected into all future prompts.",
    },
    {
        no: "04", name: "casting", model: "sheet images on appearance",
        line: "Faces that survive",
        body: "The first time a character appears, a canonical character sheet is rendered. That sheet becomes one of the reference images injected into every prompt containing that character.",
    },
    {
        no: "05", name: "artist", model: "Flash draft · seconds",
        line: "The draft stage",
        body: "Draws the actual frame from the prompt + reference stack (sheets, style ref, last frames). Drafts arrive in seconds and are always shown — quality=draft ships them as-is.",
    },
    {
        no: "06", name: "critic", model: "Gemini Flash · VLM judge",
        line: "Scores every frame",
        body: "A separate vision model judges each frame for identity match, style match and prompt fidelity. Pass → promote. Fail → targeted fix with the critic's notes, up to two retries, then accept-and-flag.",
    },
    {
        no: "07", name: "hero", model: "Gemini Pro Image · 2K",
        line: "The premium pass",
        body: "Pro requests re-render the chosen frame at 2K with the whole reference stack (up to 14 images). Auto quality fires a hero pass only when the critic keeps failing — spend with intent.",
    },
    {
        no: "08", name: "memory", model: "Gemini Flash",
        line: "Never forgets",
        body: "Story summary, relationships, and character details roll forward after every page, so page 40 is always written as a continuation of page 39 — not a fresh scene.",
    },
];

function Code({ children }: { children: React.ReactNode }) {
    return (
        <pre className="overflow-x-auto border border-border bg-zinc-950/60 dark:bg-black/40 p-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
            {children}
        </pre>
    );
}

export default function HowItWorksPage() {
    return (
        <MarketingShell>
            <div className="container mx-auto px-6 py-20 max-w-4xl">
                <div className="mb-16">
                    <div className="flex items-center gap-2 mb-4">
                        <motion.div initial={{ width: 0 }} animate={{ width: 32 }} transition={{ duration: 0.8 }} className="h-px bg-primary" />
                        <span className="text-xs font-mono uppercase tracking-widest text-primary">How It Works</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-6 leading-[0.95]">
                        One pipeline. <br />
                        <span className="font-serif font-light italic lowercase text-muted-foreground tracking-normal">No drift.</span>
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm leading-relaxed border-l-2 border-primary/30 pl-4 max-w-2xl">
                        {"// "}Comicly is not "an AI art tool for books". It is an agent pipeline that plans, draws,
                        self-judges and remembers — per page, per book.
                    </p>
                </div>

                <div className="space-y-px border border-border mb-20">
                    {STAGES.map((s, i) => (
                        <motion.div
                            key={s.no}
                            initial={{ opacity: 0, x: -12 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, margin: "-40px" }}
                            transition={{ duration: 0.4, delay: 0.05 }}
                            className="grid grid-cols-[auto_1fr] md:grid-cols-[64px_220px_1fr] gap-4 bg-card/20 p-6 border-b border-border/50 last:border-0"
                        >
                            <span className="font-mono text-xs text-primary pt-1">{s.no}</span>
                            <div>
                                <div className="font-mono text-sm uppercase tracking-widest text-foreground">{s.name}</div>
                                <div className="font-mono text-[10px] text-muted-foreground mt-1">{s.model}</div>
                            </div>
                            <div className="md:pl-4">
                                <div className="text-foreground text-sm mb-2">{s.line}</div>
                                <p className="text-muted-foreground text-xs leading-relaxed font-mono">{s.body}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <section className="mb-16">
                    <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-tight mb-6">
                        Why characters <span className="font-serif italic font-light lowercase text-muted-foreground tracking-normal">stay put</span>
                    </h2>
                    <p className="text-sm text-muted-foreground font-mono mb-6">
                        Two mechanisms work together: an immutable style bible, and deterministic seeds derived from
                        the book's anchor plus the page number:
                    </p>
                    <Code>
{`seed = (seed_anchor * 7919 + page_no * 104729) % 2_000_000_000

# page 41 of a book whose bible locked anchor=30177:
seed = (30177 * 7919 + 41 * 104729) % 2_000_000_000
     = 252_471_930`}
                    </Code>
                    <p className="text-sm text-muted-foreground font-mono mt-4">
                        Re-render page 41 twice and it uses the same seed, same bible, same sheets — the only source
                        of variance is your request (quality, panels).
                    </p>
                </section>

                <section className="mb-16">
                    <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-tight mb-6">
                        The critic doesn't take the <span className="font-serif italic font-light lowercase text-muted-foreground tracking-normal">artist's word</span>
                    </h2>
                    <p className="text-sm text-muted-foreground font-mono mb-6">
                        Every draft is scored by a second model before anything reaches your screen. Real verdict shape:
                    </p>
                    <Code>
{`{
  "identity_match": 0.91,
  "style_match":    0.86,
  "prompt_match":   0.88,
  "drift_score":    0.14,
  "passed": true,          // min(scores) >= threshold (0.75)
  "fix_notes": "",
  "attempt": 0
}`}
                    </Code>
                    <p className="text-sm text-muted-foreground font-mono mt-4">
                        Failed verdicts come back with concrete fix notes ("left hand missing anchor ring") that the
                        artist agent receives on its retry — not a vague "try again".
                    </p>
                </section>

                <section className="mb-16">
                    <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-tight mb-6">
                        Live status, not a <span className="font-serif italic font-light lowercase text-muted-foreground tracking-normal">spinner</span>
                    </h2>
                    <p className="text-sm text-muted-foreground font-mono mb-6">
                        While a page renders, you watch the pipeline move over Server-Sent Events:
                    </p>
                    <Code>
{`POST /api/v1/books/{id}/generate   →   202 { "job_id": "…" }
GET  /api/v1/jobs/{job_id}/stream  →   SSE

data: { "status": "reading",     "progress": 10 }
data: { "status": "directing",   "progress": 30 }
data: { "status": "drafting",    "progress": 60 }
data: { "status": "critiquing",  "progress": 72 }
data: { "status": "hero",        "progress": 85 }
data: { "status": "done", "progress": 100, "image_url": "…" }`}
                    </Code>
                </section>

                <div className="text-center border-t border-border pt-12">
                    <h2 className="text-2xl font-bold uppercase tracking-tight mb-3">See it running yourself</h2>
                    <p className="font-mono text-xs text-muted-foreground mb-6">{"// "}no signup, draft quality, ~40 seconds</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/playground">
                            <Button className="w-full sm:w-auto h-11 px-8 text-xs font-mono uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 rounded-none">
                                Open The Playground
                            </Button>
                        </Link>
                        <Link href="/pricing">
                            <Button variant="outline" className="w-full sm:w-auto h-11 px-8 text-xs font-mono uppercase tracking-widest border-border rounded-none">
                                See Pricing
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </MarketingShell>
    );
}
