/**
 * Section title + optional one-line lede. Sizes come from the type scale in globals.css (--fs-*),
 * which also carries the smaller Thai steps.
 * No label above the title and no entrance animation: headings stay still so the motion budget
 * goes to things people actually do.
 *  - size "md" (default): a section's main title
 *  - size "sm": a secondary band such as "why book direct"
 *  - tone "dark": on deep bands (paper title, softened lede)
 */
const SIZES = {
  md: "text-h2",
  sm: "text-h3",
} as const;

export function SectionHeading({
  title,
  id,
  lede,
  tone = "light",
  size = "md",
  className = "",
}: {
  title: string;
  id?: string;
  lede?: string;
  tone?: "light" | "dark";
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <div className={`mb-12 max-w-3xl md:mb-16 ${className}`}>
      <h2 id={id} className={`${SIZES[size]} ${tone === "dark" ? "text-paper" : ""}`}>
        {title}
      </h2>
      {lede && <p className={`mt-4 max-w-xl text-lg ${tone === "dark" ? "text-canvas/75" : "text-ink-soft"}`}>{lede}</p>}
    </div>
  );
}
