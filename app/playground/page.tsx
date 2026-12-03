"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SparklesIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { MarketingShell } from "@/components/marketing/site-shell";
import { STYLE_PRESETS } from "@/components/marketing/style-presets";
import { PlayError, PlayEvent, kickPlayground, pollPlayground, subscribePlayground } from "@/lib/playground";

const SAMPLES: { name: string; text: string }[] = [
    {
        name: "Noir Detective",
        text: `The rain had not stopped for three days, and neither had Detective Mara Kessler. She stood under the broken awning of the Blue Heron Hotel, watching the man she had been chasing for two weeks step into a taxi. The neon from the pawn shop across the street painted his face pink, then violet, then nothing as the car slid into traffic.

"Follow him," she said to her partner, catching only a crooked smile in the rearview mirror. "And this time, don't lose him." It had started as an insurance case — a burned-down nightclub, a missing ledger, six names that all traced back to the harbor authority. Now two of those names were dead, and the ledger was lying in a coffee can against the tub of an empty room.`,
    },
    {
        name: "Fantasy Order",
        text: `Rin climbed the last switchback before the monastery gate, her boots slick with frost. Below her, the valley slept under a shell of morning mist, and the river Kalun wound through it like a thread of hammered silver. Somewhere behind that gate was Master Hu — the one teacher who had survived the fall of the Bell Tower, and the first to refuse the Iron General's feast when the banners smoked.

The gate opened before she knocked. A boy not older than ten bowed, holding a paper lantern, and said, "Weapons go in the river. That is the rule." Rin looked at the blade across her back — steel her mother had traded a kingdom for — and, for the first time in nine years, considered the rule.`,
    },
    {
        name: "Sci-Fi Port",
        text: `Docking Bay Eleven still smelled of engine grease and burnt ozone, the smell that every freighter crew pretends to hate and secretly loves. Captain Yun had thirty minutes before the Haraji customs writ expired, twenty-two crates of undeclared oxides nobody would speak of, and exactly one route out of the system that did not pass a scanner grid.

The cat-bird in the hold had already started complaining. "I heard you," Yun said, tossing it a sealed pack of protein — the good stuff. The deck shuddered under her as the tug cables hooked in, and Ola's voice crackled over the ship-bone radio: "Captain, the port is asking for a name. A real one."`,
    },
];

const STAGES: string[] = [
    "queued", "reading", "directing", "casting", "drafting", "critiquing", "hero", "saving", "done",
];

const STAGE_LABELS: Record<string, string> = {
    queued: "Queued",
    reading: "Reader scans the page",
    directing: "Director plans the panels",
    casting: "Casting checks characters",
    drafting: "Artist draws the draft",
    critiquing: "Critic scores the frame",
    hero: "Hero pass renders",
    saving: "Saving frame",
    done: "Done",
};

export default function PlaygroundPage() {
    const [text, setText] = useState(SAMPLES[0].text);
    const [styleIdx, setStyleIdx] = useState(0);
    const [panels, setPanels] = useState(1);
    const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
    const [stage, setStage] = useState("queued");
    const [progress, setProgress] = useState(0);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [critic, setCritic] = useState<PlayEvent["critic_out"] | null>(null);
    const [reader, setReader] = useState<PlayEvent["reader_out"] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [elapsed, setElapsed] = useState(0);
    const alive = useRef(true);
    const stops = useRef<(() => void)[]>([]);

    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
            stops.current.forEach((s) => s());
            stops.current = [];
        };
    }, []);

    useEffect(() => {
        if (status !== "running") return;
        const t = setInterval(() => setElapsed((e) => e + 1), 1000);
        return () => clearInterval(t);
    }, [status]);

    const handleEvent = useCallback((ev: PlayEvent) => {
        if (!alive.current) return;
        setStage(ev.status);
        setProgress(ev.progress ?? 0);
        if (ev.critic_out && Object.keys(ev.critic_out).length) setCritic(ev.critic_out);
        if (ev.reader_out && Object.keys(ev.reader_out).length) setReader(ev.reader_out);
        if (ev.image_url) setImageUrl(ev.image_url);
        if (ev.status === "done") setStatus("done");
        if (ev.status === "error") {
            setStatus("error");
            setError(ev.error ?? "Render failed.");
        }
    }, []);

    const run = useCallback(async () => {
        if (status === "running") return;
        stops.current.forEach((s) => s());
        stops.current = [];
        setStatus("running");
        setStage("queued");
        setProgress(0);
        setImageUrl(null);
        setCritic(null);
        setReader(null);
        setError(null);
        setElapsed(0);
        try {
            const kick = await kickPlayground({
                text,
                style: STYLE_PRESETS[styleIdx].art_style,
                lighting: STYLE_PRESETS[styleIdx].lighting,
                panels,
            });
            const stopStream = subscribePlayground(kick.job_id, handleEvent, () => {
                // stream dropped → poll once a second as fallback
                const timer = setInterval(async () => {
                    try {
                        const ev = await pollPlayground(kick.job_id);
                        handleEvent(ev);
                        if (ev.status === "done" || ev.status === "error") clearInterval(timer);
                    } catch {
                        /* transient */
                    }
                }, 1000);
                stops.current.push(() => clearInterval(timer));
            });
            stops.current.push(stopStream);
        } catch (e) {
            setStatus("error");
            setError(
                e instanceof PlayError
                    ? e.message
                    : "Could not start a demo render.",
            );
        }
    }, [status, text, styleIdx, panels, handleEvent]);

    const stageIndex = STAGES.indexOf(stage);
    const running = status === "running";

    return (
        <MarketingShell>
            <div className="container mx-auto px-6 py-12 max-w-6xl">
                <div className="max-w-2xl mb-12">
                    <div className="flex items-center gap-2 mb-4">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: 32 }}
                            transition={{ duration: 0.8 }}
                            className="h-px bg-primary"
                        />
                        <span className="text-xs font-mono uppercase tracking-widest text-primary">Live Demo</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-4 leading-[0.95]">
                        The <span className="font-serif font-light italic lowercase text-muted-foreground tracking-normal">playground</span>
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm leading-relaxed border-l-2 border-primary/30 pl-4">
                        {"// "}Pick a paragraph, pick a look, watch the full pipeline run: reader → director → artist → critic. No account. Draft quality, free.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8">
                    <div>
                        <div className="flex flex-wrap gap-2 mb-4">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground self-center mr-1">Sample:</span>
                            {SAMPLES.map((s) => (
                                <button
                                    key={s.name}
                                    onClick={() => setText(s.text)}
                                    className="text-[10px] font-mono uppercase tracking-widest border border-border px-3 py-1.5 hover:border-primary/50 hover:text-primary transition-colors"
                                >
                                    {s.name}
                                </button>
                            ))}
                        </div>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            rows={8}
                            maxLength={6000}
                            spellCheck={false}
                            className="w-full bg-card/40 border border-border font-serif text-base leading-loose p-5 outline-none focus:border-primary/50 transition-colors resize-y"
                            aria-label="Story excerpt to visualize"
                        />
                        <div className="flex justify-between items-center mt-2 mb-6 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                            <span>{text.length} / 6000 chars</span>
                            <span>Normal pasted text works</span>
                        </div>

                        <div className="mb-6">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-2">Style</span>
                            <div className="flex flex-wrap gap-2">
                                {STYLE_PRESETS.map((p, i) => (
                                    <button
                                        key={p.label}
                                        onClick={() => setStyleIdx(i)}
                                        className={`text-[10px] font-mono uppercase tracking-widest border px-3 py-1.5 transition-colors ${
                                            styleIdx === i
                                                ? "border-primary text-primary bg-primary/5"
                                                : "border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
                                        }`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mb-8">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-2">Panels</span>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4].map((n) => (
                                    <button
                                        key={n}
                                        onClick={() => setPanels(n)}
                                        className={`w-10 h-10 border font-mono text-xs transition-colors ${
                                            panels === n
                                                ? "border-primary text-primary bg-primary/5"
                                                : "border-border text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        {n}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <Button
                            onClick={run}
                            disabled={running || text.trim().length < 60}
                            className="h-12 px-8 text-sm font-mono uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 rounded-none transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]"
                        >
                            <SparklesIcon className="w-4 h-4 mr-2" />
                            {running ? "Rendering…" : "Visualize"}
                        </Button>
                    </div>

                    <div className="w-full lg:w-[440px] flex flex-col gap-4">
                        <div className="border border-border bg-zinc-950/60 dark:bg-black/40 p-4 font-mono text-[11px] leading-relaxed">
                            <div className="flex items-center justify-between text-muted-foreground mb-3">
                                <span className="uppercase tracking-widest">Pipeline Monitor</span>
                                <span>{running ? `${elapsed}s` : status === "done" ? "complete" : "idle"}</span>
                            </div>
                            <div className="space-y-1">
                                {STAGES.slice(0, 8).map((s, i) => {
                                    const active = running && stageIndex === i;
                                    const passed = stageIndex > i || status === "done";
                                    return (
                                        <div
                                            key={s}
                                            className={`flex items-center gap-2 transition-colors ${
                                                active ? "text-primary" : passed ? "text-emerald-500" : "text-muted-foreground/40"
                                            }`}
                                        >
                                            <span className="w-[110px] uppercase tracking-widest">{s}</span>
                                            <span className="flex-1 h-px bg-current opacity-30" />
                                            <span>{active ? "running…" : passed ? " ✓" : "···"}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            {critic && (
                                <div className="mt-3 pt-3 border-t border-border/50 grid grid-cols-3 gap-2 text-center">
                                    {[
                                        ["identity", critic.identity_match],
                                        ["style", critic.style_match],
                                        ["prompt", critic.prompt_match],
                                    ].map(([k, v]) => (
                                        <div key={String(k)}>
                                            <span className="block text-muted-foreground uppercase tracking-widest text-[9px]">{k}</span>
                                            <span className="text-foreground">{typeof v === "number" ? v.toFixed(2) : "—"}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="border border-border bg-card/30 min-h-[280px] flex items-center justify-center relative overflow-hidden">
                            {imageUrl && status === "done" ? (
                                <motion.img
                                    initial={{ opacity: 0, scale: 0.97 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.6 }}
                                    src={imageUrl}
                                    alt="Generated comic frame"
                                    className="w-full h-auto"
                                />
                            ) : running ? (
                                <div className="p-8 text-center">
                                    <div className="w-10 h-10 border-2 border-primary/30 border-t-primary mx-auto rounded-full animate-spin mb-4" />
                                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                        {STAGE_LABELS[stage] ?? stage}
                                    </p>
                                    <div className="w-48 h-1 bg-border mt-4 mx-auto">
                                        <div className="h-full bg-primary transition-all duration-700" style={{ width: `${progress}%` }} />
                                    </div>
                                </div>
                            ) : status === "error" ? (
                                <div className="p-8 text-center text-red-500 font-mono text-xs max-w-[280px]">{error}</div>
                            ) : (
                                <div className="p-8 text-center text-muted-foreground font-mono text-xs">
                                    {"// "}Your frame appears here
                                </div>
                            )}
                        </div>

                        {reader?.resolved_characters && reader.resolved_characters.length > 0 && (
                            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                {`// cast: ${reader.resolved_characters.join(", ")}`}
                            </p>
                        )}
                        {status === "done" && (
                            <div className="flex gap-3">
                                <Button onClick={run} variant="outline" className="flex-1 h-10 text-xs font-mono uppercase tracking-widest rounded-none">
                                    Try Another
                                </Button>
                                <Link href="/pricing" className="flex-1">
                                    <Button className="w-full h-10 text-xs font-mono uppercase tracking-widest bg-foreground text-background hover:bg-foreground/90 rounded-none">
                                        Get Full Quality →
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-16 border-t border-border pt-8 text-center">
                    <p className="font-mono text-xs text-muted-foreground mb-4">
                        {"// "}Playground renders draft quality on a shared GPU quota. Accounts get the full style bible, character sheets and Pro hero passes.
                    </p>
                    <Link href="/login">
                        <Button variant="outline" className="h-10 px-6 text-xs font-mono uppercase tracking-widest border-border rounded-none">
                            Sign Up Free
                        </Button>
                    </Link>
                </div>
            </div>
        </MarketingShell>
    );
}
