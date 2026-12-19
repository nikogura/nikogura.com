// Alias for the conventional /feed.xml path. Aggregators and crawlers that guess
// this path get the same feed as /rss.xml (the canonical one advertised in the
// <head> and robots.txt) instead of a 404.
export { GET } from './rss.xml.js';
