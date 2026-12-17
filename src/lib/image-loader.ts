"use client";

/**
 * next/image custom loader.
 * - Unsplash URLs are resized by Unsplash's own CDN (no server round-trip).
 * - Local files in /public are returned unchanged (pre-size them before upload).
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 72));
    return url.toString();
  }
  return src;
}
