import type { APIRoute } from 'astro';
import { site, news, plain, readDate } from '../../lib/content';

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** An RSS 2.0 feed of the updates, so readers can follow along without visiting. */
export const GET: APIRoute = () => {
  const base = (import.meta.env.SITE ?? site.url).replace(/\/+$/, '');
  const page = `${base}/updates/`;

  const items = news
    .map((item, index) => {
      const when = readDate(item.date);
      const text = plain(item.text);
      const link = item.link ? (/^https?:\/\//.test(item.link) ? item.link : `${base}${item.link}`) : page;
      // A stable id: position from the end, so adding newer items on top never changes older ids.
      const id = `${page}#${news.length - index}`;
      return [
        '    <item>',
        `      <title>${escape(text)}</title>`,
        `      <link>${escape(link)}</link>`,
        `      <guid isPermaLink="false">${escape(id)}</guid>`,
        when.date ? `      <pubDate>${when.date.toUTCString()}</pubDate>` : '',
        `      <description>${escape(`${when.label}: ${text}`)}</description>`,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(`${site.name}: updates`)}</title>
    <link>${escape(page)}</link>
    <atom:link href="${escape(`${page}rss.xml`)}" rel="self" type="application/rss+xml" />
    <description>${escape(`Papers, talks, awards, and news from ${site.name}.`)}</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;

  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
