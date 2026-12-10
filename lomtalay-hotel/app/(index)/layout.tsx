import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import { ViewTransitionGuard } from "@/components/motion-primitives/view-transition-guard";

export default function IndexLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={fontVariables}>
      <head>
        <ViewTransitionGuard />
      </head>
      <body className="min-h-dvh bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
