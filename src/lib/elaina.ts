export const ELAINA_CATEGORY = "elaina's space";
export function isElainaPost(post: { category: string; section?: "writing" | "elaina" }) {
  return post.section ? post.section === "elaina" : post.category === ELAINA_CATEGORY;
}
// Only images in the site's own media collection can be embedded. No remote tracking or raw HTML.
export function parseArticleImage(block: string): { alt: string; src: string } | null {
  const match = block.trim().match(/^!\[([^\]\n]{1,500})\]\((\/api\/media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\/images\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp))\)$/i);
  return match ? { alt: match[1], src: match[2] } : null;
}
