import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import siteConfig from '../data/site-config';
import { sortItemsByDateDesc } from '../utils/data-utils';

// llms-full.txt — the full text of every post, inlined, so a model can ingest the
// whole corpus in one fetch instead of crawling each URL. Companion to /llms.txt.
// Convention: https://llmstxt.org.

function abs(site: URL | undefined, path: string): string {
    if (/^https?:\/\//.test(path)) {
        return path;
    }
    const base = site ? site.toString().replace(/\/$/, '') : 'https://nikogura.com';
    return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function GET(context: APIContext): Promise<Response> {
    const site = context.site;

    const posts = (await getCollection('blog')).sort(sortItemsByDateDesc);

    const sections = posts.map((post) => {
        const url = abs(site, post.data.externalUrl ?? `/blog/${post.id}/`);
        const date = new Date(post.data.publishDate).toISOString().slice(0, 10);
        const header = [
            `## ${post.data.title}`,
            '',
            `Source: ${url}`,
            `Published: ${date}`,
            post.data.tags.length ? `Tags: ${post.data.tags.join(', ')}` : null,
            post.data.excerpt ? '' : null,
            post.data.excerpt ? `> ${post.data.excerpt.trim()}` : null
        ]
            .filter((line) => line !== null)
            .join('\n');
        const body = (post.body ?? '').trim();
        return `${header}\n\n${body}`;
    });

    const preamble = [
        `# ${siteConfig.title} — Full Text`,
        '',
        `> ${siteConfig.subtitle}. ${siteConfig.description}`,
        '',
        "The complete text of every post on nikogura.com, newest first, for language models that prefer one fetch over crawling each URL. For a lighter index of links, see /llms.txt.",
        ''
    ].join('\n');

    const body = `${preamble}\n${sections.join('\n\n---\n\n')}\n`;

    return new Response(body, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8'
        }
    });
}
