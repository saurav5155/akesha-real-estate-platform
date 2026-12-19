"use client";

import { useState } from "react";
import { imageKitUrl } from "@/lib/imagekit-url";
import { imageKitVideoManifest, imageKitVideoPoster, type PropertyVideo } from "@/lib/public-api";

export function PropertyVideoPlayer({ video, title }: { video: PropertyVideo; title: string }) {
  const [failed, setFailed] = useState(false);
  const poster = imageKitUrl(video.thumbnailUrl, 960) ?? imageKitVideoPoster(video.deliveryUrl);

  return (
    <div className="property-video-player">
      <video controls preload="none" playsInline poster={poster} aria-label={`${title} video`}
        onError={() => setFailed(true)} onPlaying={() => setFailed(false)}>
        <source src={imageKitVideoManifest(video.deliveryUrl)} type="application/vnd.apple.mpegurl" />
        <source src={video.deliveryUrl} type={video.mimeType} />
        Your browser does not support video playback.
      </video>
      {failed && <p className="video-error" role="alert">This video could not be played. Please contact us for more information.</p>}
    </div>
  );
}
