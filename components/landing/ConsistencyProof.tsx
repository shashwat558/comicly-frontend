"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const IMAGES = [
    { src: "/landing-example1.png", label: "PAGE 003", note: "First appearance · portrait" },
    { src: "/landing-example4.png", label: "PAGE 128", note: "Ch. 12 · same character" },
    { src: "/landing-example2.png", label: "PAGE 306", note: "Ch. 27 · different scene & camera" },
];

export function ConsistencyProof() {
    const [active, setActive] = useState(0);
    const page = IMAGES[active];

    return (
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-8 items-center max-w-6xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="relative border border-border overflow-hidden aspect-[16/10] bg-card/40"
            >
                <motion.img
                    key={page.src}
                    src={page.src}
                    alt="Character across pages"
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-0 left-0 bg-background/80 border-r border-b border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest">
                    {page.label}
                </div>
                <div className="absolute bottom-0 inset-x-0 bg-background/85 border-t border-border px-4 py-2 font-mono text-[10px] text-muted-foreground">
                    {page.note}
                </div>
            </motion.div>

            <div>
                <div className="flex items-center gap-2 mb-4">
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: 32 }}
                        transition={{ duration: 1 }}
                        className="h-px bg-primary"
                    />
                    <span className="text-xs font-mono uppercase tracking-widest text-primary">Character Lock</span>
                </div>
                <h2 className="text-3xl md:text-5xl font-bold uppercase tracking-tight mb-6 leading-none">
                    Same face. <br />
                    <span className="text-muted-foreground italic font-serif font-light lowercase tracking-normal">Every page.</span>
                </h2>
                <p className="text-muted-foreground text-sm font-mono leading-relaxed mb-8 border-l border-border pl-4">
                    The first portrait of a character becomes a visual sheet. Every later prompt re-injects that face,
                    its wardrobe anchors, and the last three frames — so page 128 still looks like page 3.
                </p>

                <div className="flex gap-2">
                    {IMAGES.map((img, i) => (
                        <button
                            key={img.label}
                            onClick={() => setActive(i)}
                            className={`px-3 py-2 border font-mono text-[10px] uppercase tracking-widest transition-colors ${
                                active === i
                                    ? "border-primary text-primary bg-primary/5"
                                    : "border-border text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {img.label}
                        </button>
                    ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                    {["sheet_aria_v3.png", "drift 0.08", "seed lock ✓", "refs: 5"].map((chip) => (
                        <span key={chip} className="px-2 py-1 bg-secondary/50 border border-border font-mono text-[10px] text-muted-foreground">
                            {chip}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
