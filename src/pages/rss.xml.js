import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { marked } from 'marked';
import siteConfig from '../data/site-config.ts';
import { sortItemsByDateDesc } from '../utils/data-utils.ts';

// Render a post's markdown body to HTML for <content:encoded>, rewriting
// root-relative links (/blog/..., /projects/..., /_astro/...) to absolute so
// they resolve in feed readers and for models that ingest the feed directly.
function renderContent(body, site) {
    if (!body) {
        return undefined;
    }
    const base = (site ? site.toString() : 'https://nikogura.com/').replace(/\/$/, '');
    const html = marked.parse(body, { async: false });
    // Only rewrite single-slash (root-relative) URLs; leave // and full URLs alone.
    return html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${base}/`);
}

export async function GET(context) {
    const posts = (await getCollection('blog')).sort(sortItemsByDateDesc);
    return rss({
        title: siteConfig.title,
        description: siteConfig.description,
        site: context.site,
        items: posts.map((item) => ({
            title: item.data.title,
            description: item.data.excerpt,
            link: item.data.externalUrl ?? `/blog/${item.id}/`,
            pubDate: item.data.publishDate.setUTCHours(0),
            content: renderContent(item.body, context.site)
        }))
    });
}
