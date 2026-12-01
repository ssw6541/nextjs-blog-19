import { publishedDate } from "@/lib/format";
import { getPublishedPosts } from "@/lib/posts";
import { absoluteUrl, postPath, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { categoryLabel } from "@/lib/slug";

const escapeXml = (value: string) =>
  value
    // XML 1.0에서 허용하지 않는 제어 문자 제거
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export async function GET() {
  const posts = (await getPublishedPosts()).slice(0, 20);

  const items = posts.map((post) => {
    const url = escapeXml(absoluteUrl(postPath(post.slug)));
    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <category>${escapeXml(categoryLabel(post.category))}</category>
      <pubDate>${new Date(publishedDate(post)).toUTCString()}</pubDate>
    </item>`;
  });

  const lastBuild = posts.length
    ? `\n    <lastBuildDate>${new Date(
        Math.max(...posts.map((post) => Date.parse(post.updated_at))),
      ).toUTCString()}</lastBuildDate>`
    : "";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(absoluteUrl("/"))}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>ko</language>
    <atom:link href="${escapeXml(absoluteUrl("/rss.xml"))}" rel="self" type="application/rss+xml" />${lastBuild}
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
