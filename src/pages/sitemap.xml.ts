import { orderedProjects } from '../data/portfolio';
import { projectPath, siteUrl } from '../data/seo';

export function GET() {
  const pages = [
    '/', '/work/', '/library/', '/news/', '/about/', '/contact/',
    ...orderedProjects.map(p => projectPath(p.slug)),
    '/work/prd-builder/asa-finance/',
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(path => `  <url><loc>${siteUrl(path)}</loc></url>`).join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
