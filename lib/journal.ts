// The Journal, read from a file. FitBodega has no database since 2026-12:
// every post lives in data/journal/posts.json and its images in
// public/journal/. To publish a post, add a row to that file and push.
import raw from "@/data/journal/posts.json";

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  author: string | null;
  cover_image: string | null;
  tags: string[];
  reading_time_minutes: number | null;
  category: string | null;
  city: string | null;
  meta_title: string | null;
  meta_description: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string | null;
  format: "html" | "markdown";
};

/** A post without its body: what lists and cards need. Keeps article text out of list pages. */
export type PostCard = Omit<BlogPost, "content">;
const card = (p: BlogPost): PostCard => {
  const { content, ...rest } = p;
  void content;
  return rest;
};

const when = (p: BlogPost) => new Date(p.published_at ?? p.created_at).getTime();

const POSTS: BlogPost[] = [...(raw as BlogPost[])].sort((a, b) => when(b) - when(a));
const BY_SLUG = new Map(POSTS.map((p) => [p.slug, p]));

/** Every post, newest first. */
export function allPosts(): BlogPost[] {
  return POSTS;
}

export function getPost(slug: string): BlogPost | null {
  return BY_SLUG.get(slug) ?? null;
}

/** Newest posts, optionally from one section and without one slug. */
// Creator spotlights are profiles a creator sent in, with their own photos.
// They stay in their section; the front of the magazine leads with our articles.
export const SPOTLIGHT = "member_spotlight";

export function latestPosts(
  limit: number,
  opts: { category?: string; not?: string; editorialOnly?: boolean } = {},
): PostCard[] {
  return POSTS.filter(
    (p) =>
      (!opts.category || p.category === opts.category) &&
      p.slug !== opts.not &&
      !(opts.editorialOnly && p.category === SPOTLIGHT),
  ).slice(0, limit).map(card);
}

/** Plain text match on title, excerpt and body. */
export function searchPosts(q: string, category?: string): PostCard[] {
  const needle = q.trim().toLowerCase();
  return POSTS.filter((p) => {
    if (category && p.category !== category) return false;
    if (!needle) return true;
    return [p.title, p.excerpt, p.content].some((t) => (t ?? "").toLowerCase().includes(needle));
  }).map(card);
}

/** The sections a reader can browse, in menu order, with how many posts each holds. */
export const JOURNAL_SECTIONS = [
  { id: "for_creators",     label: "For Creators" },
  { id: "for_brands",       label: "For Brands" },
  { id: "member_spotlight", label: "Creator Spotlight" },
  { id: "gym_guides",       label: "Training Guides" },
  { id: "finding_training", label: "Finding a Space" },
  { id: "mission",          label: "The Field" },
  { id: "recovery_science", label: "Recovery Science" },
].map((s) => ({ ...s, count: POSTS.filter((p) => p.category === s.id).length }))
 .filter((s) => s.count > 0);
