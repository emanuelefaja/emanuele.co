// Open links to other sites in a new tab. Runs over each built page, so it covers
// templates, Markdown posts and raw HTML inside posts alike.
const A_TAG = /<a\s(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
const HREF = /\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
const REL = /(\srel\s*=\s*)(["'])(.*?)\2/i;

const bare = (host) => host.replace(/^www\./, '');

export function externalLinks(html, siteUrl) {
  const home = bare(new URL(siteUrl).hostname);
  return html.replace(A_TAG, (tag) => {
    const m = tag.match(HREF);
    const href = m && (m[1] ?? m[2] ?? m[3]);
    if (!href || !/^(https?:)?\/\//i.test(href)) return tag; // relative, #anchor, mailto:
    let host;
    try {
      host = bare(new URL(href, siteUrl).hostname);
    } catch {
      return tag;
    }
    if (host === home) return tag;

    let out = tag;
    const rel = out.match(REL);
    if (!rel) out = `<a rel="noopener"${out.slice(2)}`;
    else if (!/\bnoopener\b/i.test(rel[3])) out = out.replace(REL, `$1$2${rel[3]} noopener$2`);
    if (!/\starget\s*=/i.test(out)) out = `<a target="_blank"${out.slice(2)}`;
    return out;
  });
}
