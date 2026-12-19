"use client";

import { useState } from "react";
import { PropertyPhoto } from "@/components/public/PropertyPhoto";
import type { PropertyImage } from "@/lib/public-api";

type Props = {
  images: PropertyImage[];
  fallbackSource?: string | null;
  title: string;
};

export function PropertyGallery({ images, fallbackSource, title }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = images[selectedIndex];
  const source = selected?.deliveryUrl ?? fallbackSource;

  if (!source) {
    return <div className="detail-no-image"><span>⌂</span><p>Photos for this property will be available soon.</p></div>;
  }

  return (
    <div className={`detail-gallery${images.length < 2 ? " detail-gallery-single" : ""}`}>
      <div className="detail-main-image"><PropertyPhoto source={source} alt={title} width={1500} /></div>
      {images.length > 1 && (
        <div className="detail-image-strip" aria-label="Property photos">
          {images.map((image, index) => (
            <button type="button" key={image.id}
              className={`detail-thumb-button${index === selectedIndex ? " selected" : ""}`}
              aria-label={`Show photo ${index + 1} of ${images.length}`}
              aria-pressed={index === selectedIndex}
              onClick={() => setSelectedIndex(index)}>
              <PropertyPhoto source={image.thumbnailUrl ?? image.deliveryUrl} alt="" width={420} className="detail-thumb" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
