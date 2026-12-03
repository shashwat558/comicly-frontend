"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { STYLE_PRESETS } from "@/components/marketing/style-presets";

const REEL_IMAGES = [
    "/landing-example1.png",
    "/landing-example2.png",
    "/landing-example3.png",
    "/landing-example4.png",
];

export function StyleReel() {
    const [hovered, setHovered] = useState<number | null>(null);
    const [openLock, setOpenLock] = useState<number | null>(null);

    return (
        <div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {STYLE_PRESETS.map((preset, i) => {
                    const src = REEL_IMAGES[i % REEL_IMAGES.length];
                    const isTarget = openLock === i;
                    return (
                        <motion.button
                            key={preset.label}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: i * 0.07 }}
                            onMouseEnter={() => setHovered(i)}
                            onMouseLeave={() => setHovered(null)}
                            onClick={() => setOpenLock(isTarget ? null : i)}
                            className="group text-left border border-border bg-card/30 overflow-hidden transition-colors hover:border-primary/40"
                        >
                            <div className="relative aspect-[4/3] overflow-hidden">
                                <img
                                    src={src}
                                    alt={`${preset.label} style preview`}
                                    className={`w-full h-full object-cover transition-all duration-500 ${hovered === i ? "scale-105" : ""}`}
                                    style={{ filter: hovered === i ? preset.filter : undefined }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                                <span className="absolute bottom-2 left-2 font-mono text-[10px] uppercase tracking-widest text-white">
                                    {preset.label}
                                </span>
                            </div>
                            <div className="px-3 py-2.5 font-mono text-[9px] uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                                <span className={hovered === i ? "text-foreground" : ""}>style_lock</span>
                                <span className={isTarget ? "text-primary" : preset.accent}>{isTarget ? "◂ open" : "{…}"}</span>
                            </div>
                            {isTarget && (
                                <motion.pre
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    className="px-3 pb-3 overflow-x-auto text-[9px] leading-relaxed text-muted-foreground border-t border-border/60"
                                >
{`{ "art_style": "${preset.art_style}",
  "lighting": "${preset.lighting}",
  "realism": "stylized",
  "rendering_mode":
    "single cinematic frame…"
}`}
                                </motion.pre>
                            )}
                        </motion.button>
                    );
                })}
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {"// "}hover to preview · click to inspect the locked prompt data · one scene, six looks
            </p>
        </div>
    );
}
