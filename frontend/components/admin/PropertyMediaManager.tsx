"use client";

import { useState } from "react";
import Image from "next/image";
import { ApiError, apiFetch } from "@/lib/api-client";
import { useAdminRole } from "@/lib/use-admin-role";
import type { PropertyImage, PropertyVideo } from "@/lib/public-api";

type Auth = {
  publicKey: string;
  token: string;
  expire: number;
  signature: string;
  uploadEndpoint: string;
  folder: string;
  fileName: string;
  mediaType: "IMAGE" | "VIDEO";
  maxFileSizeBytes: number;
  maxFilesPerProperty: number;
};

type MediaResponse = { images: PropertyImage[]; videos: PropertyVideo[] };

type Props = {
  propertyId: string;
  images: PropertyImage[];
  videos: PropertyVideo[];
  onChange: (media: MediaResponse) => void;
};

export function PropertyMediaManager({ propertyId, images, videos, onChange }: Props) {
  const role = useAdminRole();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function uploadFiles(files: FileList | null, mediaType: "IMAGE" | "VIDEO") {
    if (!files?.length) return;
    setBusy(true);
    setMessage("");
    try {
      let imageOrder = images.length;
      let videoOrder = videos.length;
      for (const file of Array.from(files)) {
        const accepted = mediaType === "IMAGE"
          ? ["image/jpeg", "image/png", "image/webp", "image/avif"]
          : ["video/mp4", "video/webm", "video/quicktime"];
        if (!accepted.includes(file.type) || file.size <= 0) {
          throw new Error(`Unsupported file: ${file.name}`);
        }

        let auth: Auth;
        try {
          auth = await apiFetch<Auth>("/admin/media/upload-auth", {
            method: "POST",
            body: JSON.stringify({ propertyId, mediaType, fileName: file.name, mimeType: file.type, fileSize: file.size }),
          });
        } catch (error) {
          if (error instanceof ApiError && error.code === "IMAGEKIT_NOT_CONFIGURED") {
            throw new Error("Photo and video uploads aren't available because ImageKit isn't configured. Ask the site owner to add the ImageKit public key, private key and URL endpoint to the Apps Script project's Script Properties, then try again.");
          }
          throw error;
        }

        const form = new FormData();
        form.append("file", file);
        form.append("fileName", auth.fileName);
        form.append("publicKey", auth.publicKey);
        form.append("token", auth.token);
        form.append("expire", String(auth.expire));
        form.append("signature", auth.signature);
        form.append("folder", auth.folder);
        form.append("useUniqueFileName", "true");
        form.append("overwriteFile", "false");
        const uploadResponse = await fetch(auth.uploadEndpoint, { method: "POST", body: form });
        if (!uploadResponse.ok) throw new Error(`ImageKit upload failed (${uploadResponse.status})`);
        const uploaded = await uploadResponse.json() as { fileId?: string };
        if (!uploaded.fileId) throw new Error("ImageKit did not return an asset identifier");

        const registered = await apiFetch<MediaResponse>(`/admin/properties/${propertyId}/media/${mediaType}`, {
          method: "POST",
          body: JSON.stringify({
            fileId: uploaded.fileId,
            displayOrder: mediaType === "IMAGE" ? imageOrder : videoOrder,
            primary: mediaType === "IMAGE" && imageOrder === 0,
          }),
        });
        onChange(registered);
        if (mediaType === "IMAGE") imageOrder += 1;
        else videoOrder += 1;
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
      onChange(await apiFetch<MediaResponse>(`/admin/media/${type}/${id}`, { method: "PUT", body: JSON.stringify({ displayOrder, primary }) }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Media order could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>Property media</h2><p>Images: {images.length}/10 · Videos: {videos.length}/3</p></div></div>
      <div className="media-upload-actions">
        <label className="admin-button">{busy ? "Working…" : "Upload photos"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={busy || images.length >= 10} onChange={(event) => { void uploadFiles(event.target.files, "IMAGE"); event.currentTarget.value = ""; }} /></label>
        <label className="admin-button admin-button-secondary">{busy ? "Working…" : "Upload videos"}<input type="file" accept="video/mp4,video/webm,video/quicktime" multiple disabled={busy || videos.length >= 3} onChange={(event) => { void uploadFiles(event.target.files, "VIDEO"); event.currentTarget.value = ""; }} /></label>
      </div>
      <p className="media-help">File size, type and per-property limits are configured on the backend. Upload authorization is generated there, and ImageKit assets are verified before they’re added here.</p>
      {message && <p className="admin-message" role="status">{message}</p>}
      <div className="admin-media-grid">
        {images.map((image) => <article key={`image-${image.id}`} className="admin-media-item"><Image src={image.thumbnailUrl ?? image.deliveryUrl} alt={image.fileName} width={240} height={160} unoptimized /><div><span>{image.primary ? "Primary photo" : `Photo · order ${image.displayOrder + 1}`}</span><button type="button" disabled={busy} onClick={() => void updateMedia("IMAGE", image.id, image.displayOrder, !image.primary)}>{image.primary ? "Primary" : "Make primary"}</button><button type="button" disabled={busy} onClick={() => void updateMedia("IMAGE", image.id, Math.max(0, image.displayOrder - 1), image.primary)}>↑</button><button type="button" disabled={busy} onClick={() => void updateMedia("IMAGE", image.id, image.displayOrder + 1, image.primary)}>↓</button><button type="button" disabled={busy || role !== "SUPER_ADMIN"} onClick={() => void remove("IMAGE", image.id)}>Delete</button></div></article>)}
        {videos.map((video) => <article key={`video-${video.id}`} className="admin-media-item"><Image src={video.thumbnailUrl ?? "/images/property-fallback.svg"} alt={`Poster for ${video.fileName}`} width={240} height={160} unoptimized /><div><span>Video · order {video.displayOrder + 1}</span><button type="button" disabled={busy} onClick={() => void updateMedia("VIDEO", video.id, Math.max(0, video.displayOrder - 1), false)}>↑</button><button type="button" disabled={busy} onClick={() => void updateMedia("VIDEO", video.id, video.displayOrder + 1, false)}>↓</button><button type="button" disabled={busy || role !== "SUPER_ADMIN"} onClick={() => void remove("VIDEO", video.id)}>Delete</button></div></article>)}
      </div>
    </section>
  );
}
