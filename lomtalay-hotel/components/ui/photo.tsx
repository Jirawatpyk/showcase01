import { getImage } from "@/lib/images";

interface PhotoProps {
  src: string;
  alt?: string;
  /**
   * How wide the image is drawn, so the browser picks the right file. Required on purpose:
   * a wrong guess either wastes data on phones or looks soft on desktop.
   */
  sizes: string;
  /** Art direction: a different crop for small screens (e.g. the portrait hero). */
  mobileSrc?: string;
  mobileMedia?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  /** Defaults to "async" for lazy images and the browser default for eager ones (LCP should not wait). */
  decoding?: "async" | "sync" | "auto";
  className?: string;
  style?: React.CSSProperties;
}

/**
 * A photo from public/images served as AVIF with a WebP fallback, at the size the layout needs
 * (variants come from scripts/build-images.mjs). Server-safe: no hooks, works in server and client
 * components. `<picture>` uses display: contents, so the <img> sizes exactly like a bare <img> would.
 */
export function Photo({
  src,
  alt = "",
  sizes,
  mobileSrc,
  mobileMedia = "(max-width: 767px)",
  loading = "lazy",
  fetchPriority,
  decoding = loading === "lazy" ? "async" : "auto",
  className,
  style,
}: PhotoProps) {
  const img = getImage(src);
  const mobile = mobileSrc ? getImage(mobileSrc) : null;
  return (
    <picture className="contents">
      {mobile?.avif && <source media={mobileMedia} type="image/avif" srcSet={mobile.avif} sizes={sizes} />}
      {mobile && <source media={mobileMedia} srcSet={mobile.srcSet ?? mobile.src} sizes={sizes} />}
      {img.avif && <source type="image/avif" srcSet={img.avif} sizes={sizes} />}
      <img
        src={img.src}
        srcSet={img.srcSet}
        sizes={img.srcSet ? sizes : undefined}
        width={img.width}
        height={img.height}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding={decoding}
        className={className}
        style={style}
      />
    </picture>
  );
}
