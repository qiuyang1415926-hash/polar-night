import media from "../../content/media.json";
export type Photo = { src: string; title: string; english: string; alt: string; note: string; source?: string; example?: boolean };
export type Video = { src: string; title: string; description: string; poster?: string; source?: string; sourceLabel?: string; example?: boolean; captions?: string };
export const photos: Photo[] = media.photos;
export const videos: Video[] = media.videos;
