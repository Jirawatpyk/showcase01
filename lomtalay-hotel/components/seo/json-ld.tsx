/**
 * Renders schema.org structured data (built in lib/seo.ts). JSON-LD is data, not executable script,
 * so a plain <script type="application/ld+json"> is right (Next's JSON-LD guide). `<` is escaped so no
 * value from config/content can close the tag early.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
