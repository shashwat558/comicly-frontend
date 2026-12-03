"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MarketingShell } from "@/components/marketing/site-shell";
import { STYLE_PRESETS } from "@/components/marketing/style-presets";

interface Piece {
    src: string;
    title: string;
    sub: string;
    style: string;
}

const PIECES: Piece[] = [
    { src: "/landing-example1.png", title: "Cyberpunk Chronicles", sub: "Immersive neon-lit cityscape", style: "neo-noir cinematic" },
    { src: "/landing-example2.png", title: "Dragon's Keep", sub: "Epic scale, magical atmosphere", style: "oil painting baroque" },
    { src: "/landing-example3.png", title: "Garden of Tomorrow", sub: "Utopian vision, lush greenery", style: "soft pastel illustration" },
    { src: "/landing-example4.png", title: "Midnight Mystery", sub: "Shadowy figures, rain-slicked streets", style: "neo-noir cinematic" },
    { src: "/old-lighthouse-on-cliff-at-sunset-with-dramatic-cl.jpg", title: "The Last Keeper", sub: "Coastal gloom, golden hour", style: "classic oil painting" },
    { src: "/landing-example3.png", title: "Ferrofluid Study", sub: "Lab scene, glossy liquids", style: "retro pulp sci-fi" },
    { src: "/landing-example2.png", title: "Harbor Authority", sub: "Crime ledger chapter climax", style: "black-and-white manga" },
    { src: "/landing-example4.png", title: "Vellum", sub: "Monastery gate at dawn", style: "loose watercolor" },
];

const HERO = [
    "Every frame above was generated from plain prose — no storyboards, no briefs.",
    "Same pipeline your book will use: locked style bible, character sheets, critic-checked drafts.",
];

export default function GalleryPage() {
    const [open, setOpen] = useState<Piece | null>(null);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    return (
        <MarketingShell>
            {open && (
                <div
                    onClick={() => setOpen(null)}
                    className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-6 cursor-zoom-out"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-5xl w-full"
                    >
                        <img src={open.src} alt={open.title} className="w-full max-h-[80vh] object-contain" />
                        <div className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            <span className="text-foreground">{open.title}</span>
                            <span>style: {open.style}</span>
                            <span className="hidden sm:inline">click anywhere / esc to close</span>
                        </div>
                    </motion.div>
                </div>
            )}

            <div className="container mx-auto px-6 py-20 max-w-6xl">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                    <div className="max-w-xl">
                        <div className="flex items-center gap-2 mb-4">
                            <motion.div initial={{ width: 0 }} animate={{ width: 32 }} transition={{ duration: 0.8 }} className="h-px bg-primary" />
                            <span className="text-xs font-mono uppercase tracking-widest text-primary">Gallery</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-4 leading-[0.95]">
                            Reimagined <span className="font-serif font-light italic lowercase text-muted-foreground tracking-normal">classics</span>
                        </h1>
                        <p className="text-muted-foreground font-mono text-xs leading-relaxed">{HERO[0]}</p>
                        <p className="text-muted-foreground font-mono text-xs leading-relaxed mt-2">{HERO[1]}</p>
                    </div>
                    <Link href="/playground">
                        <Button variant="outline" className="h-10 px-6 text-xs font-mono uppercase tracking-widest rounded-none">
                            Make Your Own →
                        </Button>
                    </Link>
                </div>

                <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 [&>*]:mb-4">
                    {PIECES.map((p, i) => (
                        <motion.figure
                            key={`${p.title}-${i}`}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-60px" }}
                            transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
                            onClick={() => setOpen(p)}
                            className="group relative overflow-hidden border border-border bg-card/30 cursor-zoom-in"
                            style={{ filter: `${STYLE_PRESETS[i % STYLE_PRESETS.length].filter}` }}
                        >
                            <img src={p.src} alt={p.title} className="w-full h-auto transition-transform duration-500 group-hover:scale-105" />
                            <figcaption className="absolute inset-x-0 bottom-0 bg-background/85 backdrop-blur-sm border-t border-border px-4 py-2.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                <div className="font-mono text-[10px] uppercase tracking-widest text-foreground">{p.title}</div>
                                <div className="font-mono text-[9px] text-muted-foreground">{p.sub} · {p.style}</div>
                            </figcaption>
                        </motion.figure>
                    ))}
                </div>

                <div className="mt-16 border-t border-border pt-10 text-center">
                    <h2 className="text-2xl font-bold uppercase tracking-tight mb-3">Have a book nobody has ever made visual?</h2>
                    <p className="font-mono text-xs text-muted-foreground mb-6">
                        {"// "}Upload it in the reader. First style lock takes ~60 seconds.
                    </p>
                    <Link href="/login">
                        <Button className="h-11 px-8 text-xs font-mono uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 rounded-none">
                            Upload A Book Free
                        </Button>
                    </Link>
                </div>
            </div>
        </MarketingShell>
    );
}
