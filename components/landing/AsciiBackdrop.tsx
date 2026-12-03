"use client";

import dynamic from "next/dynamic";

const AsciiPlayer = dynamic(
  () => import("ascii-video-js/react").then((m) => m.AsciiPlayer),
  { ssr: false, loading: () => null },
);

const AsciiImage = dynamic(
  () => import("ascii-video-js/react").then((m) => m.AsciiImage),
  { ssr: false, loading: () => null },
);

const SHARED = {
  bgColor: "transparent",
  muted: true,
};

export function AsciiBackdrop({
  videoSrc = "/hero-image.jpg",
  stillSrc = "/hero-image-2.jpg",
}: {
  videoSrc?: string;
  stillSrc?: string;
}) {
  return (
    <div
      aria-hidden
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
    >
      <div className="absolute inset-0 opacity-30 dark:opacity-40 flex items-center justify-center [--asciic:var(--muted-foreground)]">
        {/* Laptop / desktop: animated ASCII video */}
        <AsciiImage
          {...SHARED}
          colorMode="colored"
          vivid
          charset="Classic"
          src={videoSrc}
          cols={680}
          dithering="floyd-steinberg"


          fontSize="auto"
          textColor="var(--asciic)"
          className="hidden md:block w-screen h-screen"
        />
        {/* Mobile: static ASCII still (poster frame of the video) */}
        <AsciiImage
          {...SHARED}
          colorMode="colored"
          charset="Classic"

          src={stillSrc}
          cols={680}
          vivid
          fontSize="auto"
          textColor="var(--asciic)"
          className="md:hidden w-full h-full"
        />
      </div>
    </div>
  );
}
