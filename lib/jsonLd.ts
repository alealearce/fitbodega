// JSON-LD serialization that is safe to interpolate inside an inline
// <script type="application/ld+json"> tag.
//
// JSON.stringify does not escape `<`, so a user-controlled string containing
// `</script><script>...</script>` would break out of the script element and
// execute as inline JavaScript on the rendered page (XSS). Escaping the four
// runes below — `<`, `>`, `&`, U+2028, U+2029 — is the same defense applied
// by Next.js's own internal JSON-LD helpers and by `serialize-javascript`.
//
// Use this everywhere we render structured data:
//   <script type="application/ld+json"
//           dangerouslySetInnerHTML={{ __html: safeJsonLd(obj) }} />
const ESCAPE: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};
const ESCAPE_RE = /[<>&\u2028\u2029]/g;

export function safeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(ESCAPE_RE, (c) => ESCAPE[c]);
}
