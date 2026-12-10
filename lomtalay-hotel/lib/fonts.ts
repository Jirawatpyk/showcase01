import { Anuphan, Trirong } from "next/font/google";

// Self-hosted at build time by next/font: no request to Google from the visitor (faster + PDPA-friendly).

/** Display — Trirong (Cadson Demak): a classical Thai serif with matching Latin in one family. */
export const trirong = Trirong({
  subsets: ["thai", "latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-trirong",
});

/** Text & UI — Anuphan: a modern loopless Thai sans, variable weight. */
export const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-anuphan",
});

export const fontVariables = `${trirong.variable} ${anuphan.variable}`;
