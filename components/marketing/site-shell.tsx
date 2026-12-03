"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

const LINKS = [
    { label: "How It Works", href: "/how-it-works" },
    { label: "Playground", href: "/playground" },
    { label: "Gallery", href: "/gallery" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/faq" },
];

export function SiteNav() {
    const pathname = usePathname();
    const [solid, setSolid] = useState(false);

    useEffect(() => {
        const onScroll = () => setSolid(window.scrollY > 24);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <nav
            className={`sticky top-0 z-50 w-full px-6 py-4 flex justify-between items-center border-b border-border/40 backdrop-blur-md transition-colors duration-300 ${
                solid ? "bg-background/90" : "bg-background/60"
            }`}
        >
            <Link href="/" className="flex items-center gap-2 group cursor-pointer">
                <motion.div
                    whileHover={{ rotate: 180 }}
                    transition={{ duration: 0.5 }}
                    className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center font-bold tracking-tighter shadow-sm shadow-primary/20"
                >
                    C
                </motion.div>
                <span className="font-mono text-sm tracking-[0.2em] font-bold group-hover:text-primary transition-colors">COMICLY</span>
            </Link>
            <div className="hidden lg:flex gap-7 text-xs font-mono tracking-widest text-muted-foreground uppercase">
                {LINKS.map((item) => {
                    const active = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`relative group transition-colors ${active ? "text-foreground" : "hover:text-foreground"}`}
                        >
                            {item.label}
                            <span
                                className={`absolute -bottom-1 left-0 h-[1px] bg-primary transition-all ${
                                    active ? "w-full" : "w-0 group-hover:w-full"
                                }`}
                            />
                        </Link>
                    );
                })}
            </div>
            <div className="flex gap-3 items-center">
                <ModeToggle />
                <Link href="/reader">
                    <Button variant="ghost" className="hidden md:flex text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground">
                        Log In
                    </Button>
                </Link>
                <Link href="/playground">
                    <Button className="h-9 px-4 text-xs font-mono uppercase tracking-wider bg-primary text-primary-foreground hover:bg-primary/90 rounded-none transition-all">
                        Try It Free
                    </Button>
                </Link>
            </div>
        </nav>
    );
}

export function SiteFooter() {
    return (
        <footer className="border-t border-border/40 py-12 relative z-10 bg-background text-[10px] font-mono uppercase tracking-widest">
            <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex flex-col gap-2 items-center md:items-start">
                    <Link href="/" className="text-foreground font-bold text-lg tracking-tight flex items-center gap-2">
                        <div className="w-4 h-4 bg-primary rounded-sm" />
                        COMICLY
                    </Link>
                    <span className="text-muted-foreground">© 2026 // Neural Narrative Systems</span>
                </div>

                <div className="flex gap-6 text-muted-foreground">
                    <Link href="/how-it-works" className="hover:text-primary transition-colors">How It Works</Link>
                    <Link href="/playground" className="hover:text-primary transition-colors">Playground</Link>
                    <Link href="/gallery" className="hover:text-primary transition-colors">Gallery</Link>
                    <Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
                    <Link href="/faq" className="hover:text-primary transition-colors">FAQ</Link>
                </div>

                <div className="flex gap-6 text-muted-foreground">
                    <span className="flex items-center gap-2">
                        Status: <span className="text-emerald-500 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span> Operational
                    </span>
                </div>
            </div>
        </footer>
    );
}

export function MarketingShell({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans relative overflow-x-hidden selection:bg-primary/20">
            <SiteNav />
            <main className="relative z-10">{children}</main>
            <SiteFooter />
        </div>
    );
}
