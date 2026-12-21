import { describeProject, orderedProjects } from './portfolio';
import { profile } from './profile';

export const siteUrl = (path: string) => new URL(path, import.meta.env.SITE).href;
export const projectPath = (slug: string) => `/work/${slug}/`;

// Both the static HTML and in-page navigation use the same public URLs and identities.
export function pageMetadata(route: string, title: string, description: string, en = false) {
  const url = new URL(route, import.meta.env.SITE);
  url.pathname = url.pathname.replace(/\/+$/, '') + '/';
  const { pathname: path, href: canonical } = url;
  const projectIndex = orderedProjects.findIndex(p => projectPath(p.slug) === path);
  const project = projectIndex < 0 ? null : describeProject(orderedProjects[projectIndex], en ? 'en' : 'zh');
  const about = path === '/about/';
  const artwork = project ? (projectIndex < 2 ? 'module' : 'w') + projectIndex
    : path.startsWith('/library/') ? 'memory' : 'signal';
  const image = siteUrl(`/visuals/${artwork}.webp`);
  const person = {
    '@type': 'Person',
    '@id': siteUrl('/about/#person'),
    name: profile.name,
    alternateName: 'Weiquan Wang',
    jobTitle: en ? 'AI Product Manager' : profile.role,
    url: siteUrl('/about/'),
    sameAs: [profile.social.linkedin, 'https://github.com/leonardwwq'],
  };
  const author = { '@id': person['@id'] };
  const website = {
    '@type': 'WebSite', '@id': siteUrl('/#website'), url: siteUrl('/'),
    name: person.name, alternateName: person.alternateName, publisher: author,
  };
  const page = {
    '@type': about ? 'ProfilePage' : 'WebPage',
    '@id': canonical + '#page', url: canonical, name: title, description,
    inLanguage: en ? 'en' : 'zh-Hans', isPartOf: { '@id': website['@id'] },
    mainEntity: about ? author : project ? {
      '@type': 'CreativeWork', '@id': canonical + '#case', name: project.title,
      description, url: canonical, image, author,
    } : undefined,
  };
  return {
    canonical,
    social: {
      'og:site_name': en ? person.alternateName : person.name,
      'og:type': about ? 'profile' : project ? 'article' : 'website',
      'og:locale': en ? 'en_US' : 'zh_CN',
      'og:title': title, 'og:description': description, 'og:url': canonical,
      'og:image': image, 'og:image:alt': project?.title ?? title,
    },
    schema: JSON.stringify({
      '@context': 'https://schema.org', '@graph': [page, website, person],
    }).replaceAll('<', '\\u003c'),
  };
}
