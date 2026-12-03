export interface StylePreset {
  label: string;
  art_style: string;
  lighting: string;
  /** tailwind filter approximation used for the style reel preview only */
  filter: string;
  accent: string;
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    label: "Neo-Noir",
    art_style: "neo-noir cinematic",
    lighting: "high-contrast, rim and neon",
    filter: "contrast(1.15) saturate(1.2) hue-rotate(-10deg)",
    accent: "text-fuchsia-500",
  },
  {
    label: "Watercolor",
    art_style: "loose watercolor picture book",
    lighting: "soft diffused daylight",
    filter: "saturate(1.3) contrast(0.9) brightness(1.08)",
    accent: "text-sky-500",
  },
  {
    label: "Manga Ink",
    art_style: "black and white manga, screentone",
    lighting: "flat cel lighting",
    filter: "grayscale(1) contrast(1.25)",
    accent: "text-zinc-400",
  },
  {
    label: "Oil Painting",
    art_style: "classic oil painting, impasto brushwork",
    lighting: "golden hour chiaroscuro",
    filter: "sepia(0.35) saturate(1.2) contrast(1.05)",
    accent: "text-amber-500",
  },
  {
    label: "Retro Sci-Fi",
    art_style: "retro pulp sci-fi illustration",
    lighting: "technicolor glow",
    filter: "saturate(1.5) hue-rotate(160deg) contrast(1.1)",
    accent: "text-teal-400",
  },
  {
    label: "Pastel Dream",
    art_style: "soft pastel illustration",
    lighting: "hazy luminous bloom",
    filter: "saturate(0.9) brightness(1.12) contrast(0.92)",
    accent: "text-pink-400",
  },
];

export const DEFAULT_STYLE_INDEX = 0;
