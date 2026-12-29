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
  return (rss.length ? rss : html).filter(x => x.title).slice(0, 5);
}

export default async () => {
  for (const path of ["/category/affiliated-colleges/feed/", "/affiliated-colleges/"]) {
    try {
      const res = await fetch(BASE + path, { headers: { "user-agent": "Mozilla/5.0 JTEC-NoteBot" }, signal: AbortSignal.timeout(4000) });
      if (!res.ok) continue;
      const items = parse(await res.text());
      if (items.length) return Response.json(items, { headers: { "Netlify-CDN-Cache-Control": "public, max-age=1800" } });
    } catch (e) { console.warn(path, e.message); }
  }
  return Response.json([], { status: 502 });
};

export const config = { path: "/api/butex" };
