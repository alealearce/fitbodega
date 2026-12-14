/**
 * A page title that already names the brand goes out whole; any other gets
 * the layout template's suffix. Titles read from the database (blog posts)
 * can carry the brand, so they go through here. scripts/check-titles.mjs
 * fails the build on a page title that names the brand any other way.
 */
export function brandedTitle(title: string | null | undefined): string | { absolute: string } | undefined {
  if (!title) return undefined;
  return /fitbodega/i.test(title) ? { absolute: title } : title;
}
