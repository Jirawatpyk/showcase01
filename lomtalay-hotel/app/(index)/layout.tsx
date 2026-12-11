import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import { ViewTransitionGuard } from "@/components/motion-primitives/view-transition-guard";
import { LanguageRedirect } from "./language-redirect";

export default function IndexLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${fontVariables} bg-deep`}>
      <head>
        <LanguageRedirect />
        <ViewTransitionGuard />
      </head>
      <body className="min-h-dvh bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
