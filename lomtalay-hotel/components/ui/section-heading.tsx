/**
 * Section title + optional one-line lede. No label above the title and no entrance animation:
 * headings stay still so the page's motion budget goes to things people actually do.
 */
export function SectionHeading({ title, id, lede, tone = "light", className = "" }: { title: string; id?: string; lede?: string; tone?: "light" | "dark"; className?: string }) {
  return (
    <div className={`mb-12 max-w-3xl md:mb-16 ${className}`}>
      <h2 id={id} className="text-[clamp(2.1rem,4.6vw,3.6rem)] [&:lang(th)]:text-[clamp(1.95rem,4.2vw,3.25rem)]">
        {title}
      </h2>
      {lede && <p className={`mt-4 max-w-xl text-lg ${tone === "dark" ? "text-canvas/75" : "text-ink-soft"}`}>{lede}</p>}
    </div>
  );
}
