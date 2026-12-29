const BASE = "https://www.butex.edu.bd";
const decode = s => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, "")
  .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();

export function parse(text) {
  // RSS feed items, or headings on the normal page
  const rss = [...text.matchAll(/<item>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>/g)]
    .map(m => ({ title: decode(m[1]), link: decode(m[2]) }));
  const html = [...text.matchAll(/<h[2-4][^>]*>\s*<a[^>]+href=["'](https:\/\/www\.butex\.edu\.bd\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/g)]
    .map(m => ({ title: decode(m[2]), link: m[1] }));
  const seen = new Set();
  return [...rss, ...html].filter(x => x.title && !seen.has(x.link) && seen.add(x.link)).slice(0, 5);
}

export default async () => {
  const found = new Map();
  for (const path of ["/category/affiliated-colleges/feed/", "/affiliated-colleges/"]) {
    try {
      const res = await fetch(BASE + path, { headers: { "user-agent": "Mozilla/5.0 JTEC-NoteBot" }, signal: AbortSignal.timeout(4000) });
      if (res.ok) for (const x of parse(await res.text())) if (!found.has(x.link)) found.set(x.link, x);
    } catch (e) { console.warn(path, e.message); }
    if (found.size >= 5) break;
  }
  if (!found.size) return Response.json([], { status: 502 });
  return Response.json([...found.values()].slice(0, 5), { headers: { "Netlify-CDN-Cache-Control": "public, max-age=1800" } });
};

export const config = { path: "/api/butex" };
