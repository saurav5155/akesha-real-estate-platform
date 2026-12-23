"use client";

import { useState } from "react";
import { imageKitUrl } from "@/lib/imagekit-url";

type Props = {
  source?: string | null;
  alt: string;
  width: number;
  className?: string;
  priority?: boolean;
  /** How wide the photo is shown, so the browser downloads a sharp enough copy. */
  sizes?: string;
};

export function PropertyPhoto({ source, alt, width, className, priority = false, sizes = "(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 360px" }: Props) {
  const [failed, setFailed] = useState(false);
  const isLocalAsset = source?.startsWith("/") ?? false;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const optimized = isLocalAsset ? `${basePath}${source}` : imageKitUrl(source, width);
  const srcSet = source && !isLocalAsset
    ? [360, 540, 720, 960, 1280, 1600]
        .map((candidateWidth) => `${imageKitUrl(source, candidateWidth)} ${candidateWidth}w`)
        .join(", ")
    : optimized?.endsWith(".webp") ? `${optimized.replace(/\.webp$/, "-card.webp")} 800w, ${optimized} 1536w` : undefined;

  if (!optimized || failed) {
    return <div className={`property-photo-fallback ${className ?? ""}`} aria-label={alt} role="img"><span>⌂</span></div>;
  }

  return (
    // ImageKit serves the transformed asset directly through its CDN.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={optimized}
      srcSet={srcSet}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      sizes={sizes}
      onError={() => setFailed(true)}
    />
  );
}
