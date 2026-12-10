import { InView } from "@/components/motion-primitives/in-view";

export function SectionHeading({ eyebrow, title, id, align = "left", children }: { eyebrow: string; title: string; id?: string; align?: "left" | "center"; children?: React.ReactNode }) {
  return (
    <InView className={`mb-10 max-w-2xl md:mb-14 ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-[clamp(2rem,4.5vw,3.25rem)]">
        {title}
      </h2>
      {children}
    </InView>
  );
}
