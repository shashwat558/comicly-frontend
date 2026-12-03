"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MarketingShell } from "@/components/marketing/site-shell";

const TIERS = [
    {
        name: "Beta",
        price: "$0",
        cadence: "free during beta",
        tag: "No card required",
        desc: "Everything you need to fall in love with the format.",
        features: [
            "3 books · EPUB, PDF, TXT",
            "Draft quality renders",
            "Full style bible + character lock",
            "4-panel layouts",
            "Community gallery access",
        ],
        cta: "Start Free",
        href: "/login",
        highlight: false,
        note: "Limited-time beta pricing forever for signups",
    },
    {
        name: "Reader",
        price: "$8",
        cadence: "/mo · planned",
        tag: "Most popular",
        desc: "For people who actually finish books.",
        features: [
            "Unlimited books",
            "Auto quality (draft + smart critic fixes)",
            "50 Pro hero renders / month · 2K",
            "Priority queue",
            "Character sheet manager",
        ],
        cta: "Join Waitlist",
        href: "/login",
        highlight: true,
        note: "Beta users keep Founder price",
    },
    {
        name: "Studio",
        price: "$18",
        cadence: "/mo · planned",
        tag: "Writers & prosumers",
        desc: "Ship visual editions of your own work.",
        features: [
            "Everything in Reader",
            "Unlimited Pro hero renders · 4K",
            "Style transfer between books",
            "EPUB export with illustrations",
            "Commercial license for your art",
        ],
        cta: "Join Waitlist",
        href: "/login",
        highlight: false,
        note: "Early API access included",
    },
];

export default function PricingPage() {
    return (
        <MarketingShell>
            <div className="container mx-auto px-6 py-20 max-w-6xl">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <div className="flex items-center gap-2 mb-4 justify-center">
                        <motion.div initial={{ width: 0 }} animate={{ width: 32 }} transition={{ duration: 0.8 }} className="h-px bg-primary" />
                        <span className="text-xs font-mono uppercase tracking-widest text-primary">Pricing</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-6 leading-[0.95]">
                        Beta is <span className="font-serif font-light italic lowercase text-muted-foreground tracking-normal">free.</span>
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm leading-relaxed border-l-2 border-primary/30 pl-4 text-left">
                        {"// "}We generate every illustration with real GPUs, so paid tiers exist to keep the lights on.
                        During beta, everything works — paid tiers are waitlisted.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                    {TIERS.map((t, i) => (
                        <motion.div
                            key={t.name}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.12 }}
                            className={`relative border p-8 flex flex-col transition-colors duration-300 ${
                                t.highlight
                                    ? "border-primary/50 bg-primary/[0.03]"
                                    : "border-border bg-card/20 hover:border-primary/25"
                            }`}
                        >
                            <div className={`absolute -top-2.5 left-6 px-2 py-1 text-[9px] font-mono uppercase tracking-widest ${
                                t.highlight ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground border border-border"
                            }`}>
                                {t.tag}
                            </div>
                            <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest mb-4">{t.name}</span>
                            <div className="text-5xl font-bold tracking-tighter mb-1">
                                {t.price}
                                <span className="text-sm text-muted-foreground font-normal ml-2">{t.cadence}</span>
                            </div>
                            <p className="font-mono text-[10px] text-muted-foreground mb-6">{t.note}</p>
                            <p className="text-sm text-muted-foreground mb-6 font-light">{t.desc}</p>
                            <ul className="space-y-3 font-mono text-xs flex-1 border-t border-border pt-6">
                                {t.features.map((f) => (
                                    <li key={f} className="flex items-start gap-2 text-foreground/80">
                                        <span className="text-primary mt-0.5">✓</span> {f}
                                    </li>
                                ))}
                            </ul>
                            <Link href={t.href} className="w-full mt-8">
                                <Button
                                    className={`w-full h-11 text-xs font-mono uppercase tracking-widest rounded-none transition-all ${
                                        t.highlight
                                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                            : "bg-foreground text-background hover:bg-foreground/90"
                                    }`}
                                >
                                    {t.cta}
                                </Button>
                            </Link>
                        </motion.div>
                    ))}
                </div>

                <div className="mt-14 text-center">
                    <p className="font-mono text-xs text-muted-foreground">
                        {"// "}Questions? <Link href="/faq" className="text-primary underline underline-offset-4">Read the FAQ</Link> —
                        or just <Link href="/playground" className="text-primary underline underline-offset-4">try the playground</Link> first.
                    </p>
                </div>
            </div>
        </MarketingShell>
    );
}
