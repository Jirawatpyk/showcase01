/**
 * A light that travels around the border of its (position: relative, rounded) parent.
 * Pure CSS (see .border-beam in app/globals.css) — no JS cost, paused for reduced-motion users.
 */
export function BorderBeam({ duration = 6 }: { duration?: number }) {
  return <span aria-hidden="true" className="border-beam" style={{ "--beam-d": `${duration}s` } as React.CSSProperties} />;
}
