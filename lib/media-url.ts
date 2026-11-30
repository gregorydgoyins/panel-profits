/**
 * Large audio/video lives in Supabase Storage (public buckets), not in /public, so the Render web
 * instance never streams it. Buckets: `podcasts` (episode audio) and `video-reels` (site/…).
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://vbcmjmakluyjnsmisoth.supabase.co";

export const PODCAST_AUDIO_BASE = `${SUPABASE_URL}/storage/v1/object/public/podcasts`;
export const SITE_VIDEO_BASE = `${SUPABASE_URL}/storage/v1/object/public/video-reels/site`;

export const podcastAudioUrl = (file: string) => `${PODCAST_AUDIO_BASE}/${file}`;
export const siteVideoUrl = (file: string) => `${SITE_VIDEO_BASE}/${file}`;

export const podcastVideoUrl = (file: string) => `${PODCAST_AUDIO_BASE}/video/${file}`;
