"use client";

import { useState } from "react";
import Image from "next/image";
import { apiFetch } from "@/lib/api-client";
import { mediaProblem, mediaRules, type MediaKind } from "@/lib/media-rules";
import { uploadPropertyMedia, type PropertyMedia } from "@/lib/property-media";
import { useAdminRole } from "@/lib/use-admin-role";
import type { PropertyImage, PropertyVideo } from "@/lib/public-api";

export type QueuedMedia = { kind: MediaKind; file: File };

type Props = {
  /** Missing until a new property is saved; files are queued until then. */
  propertyId?: string;
  images: PropertyImage[];
  videos: PropertyVideo[];
  queued: QueuedMedia[];
  onQueue: (queued: QueuedMedia[]) => void;
  onChange: (media: PropertyMedia) => void;
  disabled?: boolean;
};

export function PropertyMediaManager({ propertyId, images, videos, queued, onQueue, onChange, disabled = false }: Props) {
  const role = useAdminRole();
  const [working, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const busy = working || disabled;
  const queuedCount = (kind: MediaKind) => queued.filter((item) => item.kind === kind).length;
  const imageCount = images.length + queuedCount("IMAGE");
  const videoCount = videos.length + queuedCount("VIDEO");

  async function addFiles(files: File[], kind: MediaKind) {
    if (!files.length) return;
    const existing = kind === "IMAGE" ? imageCount : videoCount;
    const problem = mediaProblem(kind, files, existing);
    setMessage(problem);
    if (problem) return;
    if (!propertyId) {
      onQueue([...queued, ...files.map((file) => ({ kind, file }))]);
      return;
    }
    setBusy(true);
    try {
      for (const [index, file] of files.entries()) {
        setMessage(`Uploading ${index + 1} of ${files.length}: ${file.name}`);
        onChange(await uploadPropertyMedia(propertyId, kind, file, existing + index));
      }
      setMessage("Media uploaded and verified.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(type: "IMAGE" | "VIDEO", id: string) {
    setBusy(true);
    setMessage("");
    try {
      await apiFetch<void>(`/admin/media/${type}/${id}`, { method: "DELETE" });
      onChange({ images: images.filter((item) => item.id !== id), videos: videos.filter((item) => item.id !== id) });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Media could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  async function updateMedia(type: "IMAGE" | "VIDEO", id: string, displayOrder: number, primary: boolean) {
    setBusy(true);
    setMessage("");
    try {
      onChange(await apiFetch<PropertyMedia>(`/admin/media/${type}/${id}`, { method: "PUT", body: JSON.stringify({ displayOrder, primary }) }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Media order could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>Photos and videos</h2><p>Photos: {imageCount}/{mediaRules.IMAGE.max} · Videos: {videoCount}/{mediaRules.VIDEO.max}</p></div></div>
      <div className="media-upload-actions">
        <label className="admin-button">{working ? "Uploading…" : "Add photos"}<input type="file" accept={mediaRules.IMAGE.types.join(",")} multiple disabled={busy || imageCount >= mediaRules.IMAGE.max} onChange={(event) => { void addFiles(Array.from(event.target.files ?? []), "IMAGE"); event.currentTarget.value = ""; }} /></label>
        <label className="admin-button admin-button-secondary">{working ? "Uploading…" : "Add videos"}<input type="file" accept={mediaRules.VIDEO.types.join(",")} multiple disabled={busy || videoCount >= mediaRules.VIDEO.max} onChange={(event) => { void addFiles(Array.from(event.target.files ?? []), "VIDEO"); event.currentTarget.value = ""; }} /></label>
      </div>
      <p className="media-help">{propertyId ? "" : "Files you choose here upload when you save the property. "}Photos: {mediaRules.IMAGE.formats}, up to 20 MB each. Videos: {mediaRules.VIDEO.formats}, up to 100 MB each.</p>
      {message && <p className="admin-message" role="status">{message}</p>}
      {queued.length > 0 && <ul className="media-queue" aria-label="Files waiting to upload">{queued.map((item, index) => <li key={`${index}-${item.file.name}`}><span>{item.kind === "IMAGE" ? "Photo" : "Video"} · {item.file.name}</span><button type="button" disabled={busy} aria-label={`Remove ${item.file.name}`} onClick={() => onQueue(queued.filter((_, position) => position !== index))}>Remove</button></li>)}</ul>}
      <div className="admin-media-grid">
        {images.map((image) => <article key={`image-${image.id}`} className="admin-media-item"><Image src={image.thumbnailUrl ?? image.deliveryUrl} alt={image.fileName} width={240} height={160} unoptimized /><div><span>{image.primary ? "Primary photo" : `Photo · order ${image.displayOrder + 1}`}</span><button type="button" disabled={busy} onClick={() => void updateMedia("IMAGE", image.id, image.displayOrder, !image.primary)}>{image.primary ? "Primary" : "Make primary"}</button><button type="button" disabled={busy} onClick={() => void updateMedia("IMAGE", image.id, Math.max(0, image.displayOrder - 1), image.primary)}>↑</button><button type="button" disabled={busy} onClick={() => void updateMedia("IMAGE", image.id, image.displayOrder + 1, image.primary)}>↓</button><button type="button" disabled={busy || role !== "SUPER_ADMIN"} onClick={() => void remove("IMAGE", image.id)}>Delete</button></div></article>)}
        {videos.map((video) => <article key={`video-${video.id}`} className="admin-media-item"><Image src={video.thumbnailUrl ?? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/property-fallback.svg`} alt={`Poster for ${video.fileName}`} width={240} height={160} unoptimized /><div><span>Video · order {video.displayOrder + 1}</span><button type="button" disabled={busy} onClick={() => void updateMedia("VIDEO", video.id, Math.max(0, video.displayOrder - 1), false)}>↑</button><button type="button" disabled={busy} onClick={() => void updateMedia("VIDEO", video.id, video.displayOrder + 1, false)}>↓</button><button type="button" disabled={busy || role !== "SUPER_ADMIN"} onClick={() => void remove("VIDEO", video.id)}>Delete</button></div></article>)}
      </div>
    </section>
  );
}
