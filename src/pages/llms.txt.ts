import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import siteConfig from '../data/site-config';
import { sortItemsByDateDesc } from '../utils/data-utils';

// llms.txt — a curated, machine-readable index of this site for language models.
// Convention: https://llmstxt.org. Generated from the content collections so it
// never drifts from what's actually published.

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
    const projects = (await getCollection('projects')).sort(sortItemsByDateDesc);

    const postLines = posts.map((post) => {
        const url = abs(site, post.data.externalUrl ?? `/blog/${post.id}/`);
        const note = post.data.excerpt ? `: ${post.data.excerpt.trim()}` : '';
        return `- [${post.data.title}](${url})${note}`;
    });

    const projectLines = projects.map((project) => {
        const url = abs(site, `/projects/${project.id}/`);
        const note = project.data.description ? `: ${project.data.description.trim()}` : '';
        return `- [${project.data.title}](${url})${note}`;
    });

    const body = [
        `# ${siteConfig.title}`,
        '',
        `> ${siteConfig.subtitle}. ${siteConfig.description}`,
        '',
        "This is the personal site of Nik Ogura — distinguished engineer, infrastructure architect, and security practitioner, and founder of KATN Solutions. The writing covers platform engineering, Kubernetes, observability, GitOps, software supply-chain security, and the occasional philosophical tangent. The projects are open-source tools he has built and published.",
        '',
        '## Writing',
        '',
        ...postLines,
        '',
        '## Projects',
        '',
        ...projectLines,
        '',
        '## About',
        '',
        `- [About Nik Ogura](${abs(site, '/about/')}): background, experience, and how to get in touch.`,
        `- [Resume](${abs(site, '/resume/')}): full professional history.`,
        `- [Contact](${abs(site, '/contact/')}): how to reach Nik.`,
        `- [KATN Solutions](https://katn-solutions.io): his consulting company — enterprise-grade infrastructure teams can own.`,
        `- [GitHub](https://github.com/nikogura): open-source projects.`,
        `- [LinkedIn](https://www.linkedin.com/in/nikogura): professional profile.`,
        '',
        '## Feeds',
        '',
        `- [Full text](${abs(site, '/llms-full.txt')}): the complete text of every post, inlined, for ingestion in a single fetch.`,
        `- [RSS feed](${abs(site, '/rss.xml')}): all posts, newest first.`,
        `- [Sitemap](${abs(site, '/sitemap-index.xml')}): every page on the site.`,
        ''
    ].join('\n');

    return new Response(body, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8'
        }
    });
}
