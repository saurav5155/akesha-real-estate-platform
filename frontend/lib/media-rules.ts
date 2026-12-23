export type MediaKind = "IMAGE" | "VIDEO";

const MB = 1024 * 1024;

/** Mirrors the limits enforced by Apps Script (ImageKit.gs) so problems show before anything is uploaded. */
export const mediaRules = {
  IMAGE: { max: 10, maxBytes: 20 * MB, types: ["image/jpeg", "image/png", "image/webp", "image/avif"], noun: "photos", formats: "JPG, PNG, WebP or AVIF" },
  VIDEO: { max: 3, maxBytes: 100 * MB, types: ["video/mp4", "video/webm", "video/quicktime"], noun: "videos", formats: "MP4, WebM or MOV" },
} as const;

/** Returns a message describing the first problem, or an empty string when every file is acceptable. */
export function mediaProblem(kind: MediaKind, files: readonly { name: string; type: string; size: number }[], existing: number) {
  const rule = mediaRules[kind];
  if (existing + files.length > rule.max) return `A property can have up to ${rule.max} ${rule.noun}. You can add ${Math.max(0, rule.max - existing)} more.`;
  for (const file of files) {
    if (!(rule.types as readonly string[]).includes(file.type)) return `${file.name} isn't a supported format. Use ${rule.formats}.`;
    if (file.size <= 0) return `${file.name} is empty.`;
    if (file.size > rule.maxBytes) return `${file.name} is larger than ${rule.maxBytes / MB} MB.`;
  }
  return "";
}
