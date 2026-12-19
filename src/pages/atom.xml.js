// Alias for the conventional /atom.xml path. Readers that probe it get the same
// feed as /rss.xml instead of a 404. The payload is RSS 2.0, not Atom; feed
// readers detect the format from the content, so the alias is a discovery
// convenience, not a promise of the Atom schema.
export { GET } from './rss.xml.js';
