import { ApiError, apiFetch } from "@/lib/api-client";
import type { MediaKind } from "@/lib/media-rules";
import type { PropertyImage, PropertyVideo } from "@/lib/public-api";

export type PropertyMedia = { images: PropertyImage[]; videos: PropertyVideo[] };
type UploadAuth = { publicKey: string; token: string; expire: number; signature: string; uploadEndpoint: string; folder: string; fileName: string };

async function authorizeUpload(propertyId: string, mediaType: MediaKind, file: File) {
  try {
    return await apiFetch<UploadAuth>("/admin/media/upload-auth", {
      method: "POST",
      body: JSON.stringify({ propertyId, mediaType, fileName: file.name, mimeType: file.type, fileSize: file.size }),
    });
  } catch (error) {
    if (error instanceof ApiError && error.code === "IMAGEKIT_NOT_CONFIGURED") {
      throw new Error("Photo and video uploads aren't available because ImageKit isn't configured. Ask the site owner to add the ImageKit public key, private key and URL endpoint to the Apps Script project's Script Properties, then try again.");
    }
    throw error;
  }
}

/** Uploads one file straight to ImageKit, then registers it so the backend can verify it. */
export async function uploadPropertyMedia(propertyId: string, mediaType: MediaKind, file: File, displayOrder: number) {
  const auth = await authorizeUpload(propertyId, mediaType, file);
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
  const response = await fetch(auth.uploadEndpoint, { method: "POST", body: form });
  if (!response.ok) {
    const reason = await response.json().then((body: { message?: string }) => body.message, () => undefined);
    throw new Error(`ImageKit upload failed (${response.status})${reason ? `: ${reason}` : ""}`);
  }
  const uploaded = await response.json() as { fileId?: string };
  if (!uploaded.fileId) throw new Error("ImageKit did not return an asset identifier");
  return apiFetch<PropertyMedia>(`/admin/properties/${propertyId}/media/${mediaType}`, {
    method: "POST",
    body: JSON.stringify({ fileId: uploaded.fileId, displayOrder, primary: mediaType === "IMAGE" && displayOrder === 0 }),
  });
}
