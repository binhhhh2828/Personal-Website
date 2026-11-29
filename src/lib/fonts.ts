import { Geist_Mono, Inter, Playfair_Display } from "next/font/google";

/**
 * Inter with optical sizing leads the text and display stacks on every platform.
 * SF Pro remains a system fallback on Apple devices. Both cover Vietnamese.
 */
const inter = Inter({
  subsets: ["latin", "latin-ext", "vietnamese"],
  axes: ["opsz"],
  variable: "--font-inter-face",
  display: "swap",
});

/** Editorial serif for large headings, including Vietnamese. */
const serif = Playfair_Display({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif-face",
  display: "swap",
});

/** Code only (inside articles). */
const mono = Geist_Mono({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-mono-face",
  display: "swap",
});

export const fontVariables = [inter.variable, serif.variable, mono.variable].join(" ");
