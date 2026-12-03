"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { MarketingShell } from "@/components/marketing/site-shell";

const FAQS: { q: string; a: string }[] = [
    {
        q: "Can I upload any book?",
        a: "Upload anything you have the rights to read: PDF, EPUB, or plain TXT, up to 50 MB. The never-broadcast rule applies — your uploads are private to your account and visible to nobody else.",
    },
    {
        q: "Do you store my books?",
        a: "Yes — your source file is stored so the reader can display the original page layout next to generated frames, and you can re-upload or delete your books at any time from your library.",
    },
    {
        q: "How is the art style decided?",
        a: "You choose an art style when generating page 1 (or accept the default neo-noir cinematic). The style bible agent then locks art style, lighting, palette and realism into a style lock for the entire book — every later page reuses it exactly.",
    },
    {
        q: "What does 'the critic' do?",
        a: "Every draft is judged by a separate vision model for character identity, style match and prompt fidelity. If scores fall below the pass threshold, the artist gets the critic's notes and retries. After two retries it still ships, visibly flagged — never silently wrong.",
    },
    {
        q: "What's the difference between draft, auto and pro?",
        a: "Draft: fast cheap renders, shipped as soon as they pass. Auto (default): draft + targeted critic fixes, and the accepted draft is promoted. Pro: the whole page re-renders at 2K with the hero image model and the full reference stack. Existing draft frames can be upgraded any time with the Enhance button.",
    },
    {
        q: "How long does one page take?",
        a: "A draft typically renders in under 30 seconds. Pro hero passes take longer and are queued at background priority. While a page renders you watch each pipeline stage live.",
    },
    {
        q: "Is there a free tier?",
        a: "Yes — during the beta everything is free: 3 books, draft quality, all style locks, 4-panel layouts. Paid plans are listed as waitlisted; beta signups will keep a founder discount.",
    },
    {
        q: "Playground limits?",
        a: "The anonymous playground runs draft quality on shared quota, 20 renders per hour per IP, capped at ~2,000 words per paste. It cannot mint character sheets and nothing you paste there is saved.",
    },
    {
        q: "Can I delete everything?",
        a: "Delete a book and its pages, frames and memory vanish from the service. Stored images are pretty much it — no training on your content, ever.",
    },
    {
        q: "Do you produce the image with characters' exact likeness from a famous adaptaion?",
        a: "No. Character sheets are generated fresh from your text and the book's style lock. We do not train on or fetch copyrighted character likeness — your protagonist from that paperback will look like your book describes, not the movie's.",
    },
];

export default function FaqPage() {
    return (
        <MarketingShell>
            <div className="container mx-auto px-6 py-20 max-w-3xl">
                <div className="mb-14">
                    <div className="flex items-center gap-2 mb-4">
                        <motion.div initial={{ width: 0 }} animate={{ width: 32 }} transition={{ duration: 0.8 }} className="h-px bg-primary" />
                        <span className="text-xs font-mono uppercase tracking-widest text-primary">FAQ</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-6 leading-[0.95]">
                        Questions, <span className="font-serif font-light italic lowercase text-muted-foreground tracking-normal">answered</span>
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm leading-relaxed border-l-2 border-primary/30 pl-4">
                        {"// "}What people ask before trusting us with their favorite book.
                    </p>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                >
                    <Accordion type="single" collapsible className="w-full border border-border">
                        {FAQS.map((f, i) => (
                            <AccordionItem key={i} value={`q-${i}`} className="border-b border-border/50 last:border-0">
                                <AccordionTrigger className="px-6 py-5 text-left font-mono text-xs uppercase tracking-widest hover:no-underline">
                                    {f.q}
                                </AccordionTrigger>
                                <AccordionContent className="px-6 pb-6 text-sm text-muted-foreground font-light leading-relaxed">
                                    {f.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </motion.div>

                <div className="mt-14 text-center">
                    <p className="font-mono text-xs text-muted-foreground mb-5">
                        {"// "}still unsure? just run it once:
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/playground">
                            <Button className="w-full sm:w-auto h-11 px-8 text-xs font-mono uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 rounded-none">
                                Try The Playground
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
