// Cleans a visitor's search words before they go into a PostgREST .or() filter.
// The search pages query with the admin client, and a comma or bracket in the
// words would let a visitor add filters of their own, for example to guess
// hidden columns such as owner emails letter by letter. Only letters, numbers,
// spaces and a few joining marks get through. Added 2026-12-12.
export function cleanSearchTerm(raw: string | null | undefined): string {
  return (raw ?? "")
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}\s'&.-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}
