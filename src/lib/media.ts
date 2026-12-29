/**
 * Cloudflare R2 media helper for World Airport Index.
 *
 * When VITE_MEDIA_URL is unset (default prior to R2 provisioning), returns null
 * so zero broken <img> or <video> tags render and pages gracefully fall back to
 * crisp vector aviation radar/runway diagrams.
 *
 * Target bucket: airport-index-media
 * Proposed CDN:  https://airport.mainindex.fun (pending DNS approval)
 */
const MEDIA_BASE = (import.meta.env.VITE_MEDIA_URL ?? '').trim().replace(/\/$/, '');

export interface AirportMediaUrls {
  image: string;
  image640: string;
  video: string;
  poster: string;
}

export function isMediaEnabled(): boolean {
  return Boolean(MEDIA_BASE);
}

export function getAirportMedia(slug: string): AirportMediaUrls | null {
  if (!MEDIA_BASE) return null;
  return {
    image: `${MEDIA_BASE}/images/${slug}.webp`,
    image640: `${MEDIA_BASE}/images/${slug}-640.webp`,
    video: `${MEDIA_BASE}/videos/${slug}-cinematic.mp4`,
    poster: `${MEDIA_BASE}/videos/${slug}-poster.webp`,
  };
}

export function getBannerMedia(key: string): string | null {
  if (!MEDIA_BASE) return null;
  return `${MEDIA_BASE}/banners/${key}.webp`;
}
