import { Fraunces, IBM_Plex_Sans_Thai, Noto_Serif_Thai } from "next/font/google";

// Self-hosted at build time by next/font: no request to Google from the visitor (faster + PDPA-friendly).
export const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-fraunces",
});

export const serifThai = Noto_Serif_Thai({
  subsets: ["thai"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-serif-thai",
});

export const plexThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-plex-thai",
});

export const fontVariables = `${fraunces.variable} ${serifThai.variable} ${plexThai.variable}`;
