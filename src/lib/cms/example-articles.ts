export const exampleArticleCategory = "cms:article-examples";
export function exampleArticleSlug(slug: string) { return `cms-article-example-${slug}`; }
export type ExampleArticleSummary = { slug: string; title: string; status: "published" | "archived" };

export function applyExampleArticleStates<T extends { slug: string; title: string }>(items: T[], rows: { slug: string; body: string }[]): (T & { status: "published" | "archived" })[] {
  return items.map(item => {
    const row = rows.find(row => row.slug === exampleArticleSlug(item.slug));
    let hidden = false;
    if (row) try {
      const state: unknown = JSON.parse(row.body);
      hidden = Boolean(state && typeof state === "object" && "version" in state && state.version === 1 && "articleSlug" in state && state.articleSlug === item.slug && "hidden" in state && state.hidden === true);
    } catch { /* A malformed setting cannot hide a different article. */ }
    return { ...item, status: hidden ? "archived" : "published" };
  });
}
