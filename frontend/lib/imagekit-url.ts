export function imageKitUrl(source: string | null | undefined, width: number, quality = 78) {
  if (!source) return null;
  try {
    const url = new URL(source);
    const transform = `w-${width},q-${quality},f-auto`;
    const current = url.searchParams.get("tr");
    url.searchParams.set("tr", current ? `${current},${transform}` : transform);
    return url.toString();
  } catch {
    return source;
  }
}
