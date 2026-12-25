const STORAGE = "https://tblfnxaedhmwydjqngnb.supabase.co/storage/v1/object/public/";

/** Widths the server may produce. Must match `images.sizes` in vercel.json. */
const WIDTHS = [96, 256, 384, 640, 1080] as const;

/**
 * A resized, compressed copy of an image uploaded in /admin, made by Vercel.
 * Drawings (SVG), other addresses and local development use the original.
 */
export const imageUrl = (url: string, width: (typeof WIDTHS)[number]) => {
  if (!import.meta.env.PROD || !url.startsWith(STORAGE) || /\.svg(\?|$)/i.test(url)) return url;
  return `/_vercel/image?url=${encodeURIComponent(url)}&w=${width}&q=75`;
};
