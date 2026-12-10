import type { Locale } from "@/config/site";
import { rooms } from "@/content/catalog";
import { Photo } from "@/components/ui/photo";
import { Surface, type SurfaceElevation } from "@/components/ui/surface";
import { SURFACE_SHOWCASE_COPY as COPY } from "./copy";

const ELEVATIONS: SurfaceElevation[] = ["flat", "float", "card", "panel"];

/** Styleguide demo (server): paper at every elevation, glass over a photo, deep and tint on dark. */
export function SurfaceShowcase({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {ELEVATIONS.map((e) => (
          <Surface key={e} elevation={e} className="min-h-28 text-sm">
            {t.elevations[e]}
          </Surface>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-frame">
        <Photo src={rooms[0].images[0]} sizes="(min-width: 1024px) 60rem, 100vw" className="aspect-[21/9] w-full object-cover" />
        <Surface tone="glass" elevation="panel" padding="sm" className="absolute bottom-4 left-4 right-4 text-sm sm:right-auto">
          {t.glass}
        </Surface>
      </div>

      <Surface tone="deep" padding="lg" className="grid gap-4 sm:grid-cols-2" data-surface-demo="deep">
        <p className="text-sm">{t.deep}</p>
        <Surface tone="tint" padding="sm" className="text-sm">
          {t.tint}
        </Surface>
        <a href="#surfaces-title" className="text-sm underline">
          {t.focus}
        </a>
      </Surface>
    </div>
  );
}
