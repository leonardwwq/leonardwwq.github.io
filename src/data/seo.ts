import { describeProject, featuredProjects, orderedProjects } from './portfolio';
import { profile } from './profile';

export const siteUrl = (path: string) => new URL(path, import.meta.env.SITE).href;
export const projectPath = (slug: string) => `/work/${slug}/`;

// Keep search summaries separate from visible page copy, including the homepage slogan.
const topics = {
  agent: ['AI Agent', 'AI Agent'],
  decision: ['人机协同决策', 'Human–AI decision-making'],
} as const;

type SearchInfo = {
  topics: (keyof typeof topics)[];
  zh?: string;
  en?: string;
};

export const searchInfo: Record<string, SearchInfo | undefined> = {
  '/': {
    topics: ['agent', 'decision'],
    zh: '王伟权，AI 产品经理，关注人机协同决策。在他设计的 Apple 搜索广告投放流程中，AI Agent 分析关键词、搭建账户结构并监测效果，优化师决定采纳哪些调整建议。',
    en: 'Weiquan Wang is an AI Product Manager focused on human–AI decision-making. His Apple Search Ads AI Agent lets campaign managers approve individual changes.',
  },
  '/work/': {
    topics: ['agent'],
    zh: 'AI 产品经理王伟权的作品集。查看 AI Agent 如何自动化 Apple 搜索广告投放，试用 Agent Lab 工作台原型，浏览数据产品和开源工具。',
    en: 'Explore AI Product Manager Weiquan Wang’s portfolio, including an AI Agent for Apple Search Ads, the Agent Lab prototype, analytics products and open-source tools.',
  },
  '/about/': { topics: ['decision'] },
  '/library/': {
    topics: ['decision'],
    zh: '王伟权关于人机协同决策、用户研究和产品设计的阅读笔记与产品随笔。',
    en: 'Weiquan Wang’s reading notes and essays on human–AI decision-making, user research and product design.',
  },
  [projectPath('ai-copilot-assistant')]: {
    topics: ['agent', 'decision'],
    zh: '王伟权负责的 ASA 全流程投放项目中，AI Agent 分析关键词、搭建广告系列和广告组，监测花费与转化，并在授权范围内调优。优化师可以只调整出价，保留原有受众。',
    en: 'Weiquan Wang’s AI Agent for Apple Search Ads analyzes keywords, sets up campaigns and monitors spend and conversions. Managers can approve bids without changing audiences.',
  },
  [projectPath('agent-lab')]: {
    topics: ['agent'],
    zh: 'Agent Lab 是王伟权设计的 AI Agent 工作台原型，可配置工具表单、查看任务记录，并在下一项任务中复用结果。演示在浏览器内模拟，未接入真实模型。',
    en: 'Agent Lab is Weiquan Wang’s AI Agent workspace prototype. Configure tools, review task history and reuse outputs in a browser simulation with no live model.',
  },
};

// Both the static HTML and in-page navigation use the same public URLs and identities.
export function pageMetadata(route: string, title: string, fallback: string, en = false) {
  const url = new URL(route, import.meta.env.SITE);
  url.pathname = url.pathname.replace(/\/+$/, '') + '/';
  const { pathname: path, href: canonical } = url;
  const locale = en ? 'en' : 'zh';
  // Individual notes share /library/ but have their own titles and descriptions.
  const info = url.searchParams.has('entry') ? undefined : searchInfo[path];
  const description = info?.[locale] ?? fallback;
  const subjects = info?.topics.map(key => ({
    '@type': 'Thing', name: topics[key][en ? 1 : 0],
  }));
  const projectIndex = orderedProjects.findIndex(p => projectPath(p.slug) === path);
  const project = projectIndex < 0 ? null : describeProject(orderedProjects[projectIndex], locale);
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
    knowsAbout: about || path === '/' ? Object.values(topics).map(names => names[en ? 1 : 0]) : undefined,
    url: siteUrl('/about/'),
    sameAs: [profile.social.linkedin, 'https://github.com/leonardwwq'],
  };
  const author = { '@id': person['@id'] };
  const website = {
    '@type': 'WebSite', '@id': siteUrl('/#website'), url: siteUrl('/'),
    name: person.name, alternateName: person.alternateName, publisher: author,
  };
  const page = {
    '@type': about ? 'ProfilePage' : path === '/work/' ? 'CollectionPage' : 'WebPage',
    '@id': canonical + '#page', url: canonical, name: title, description,
    inLanguage: en ? 'en' : 'zh-Hans', isPartOf: { '@id': website['@id'] },
    about: subjects,
    mentions: path === '/' || path === '/work/' ? featuredProjects.map(item => {
      const url = siteUrl(projectPath(item.slug));
      return {
        '@type': 'CreativeWork', '@id': url + '#case', url,
        name: describeProject(item, locale).title, author,
      };
    }) : undefined,
    mainEntity: about || path === '/' ? author : project ? {
      '@type': 'CreativeWork', '@id': canonical + '#case', name: project.title,
      description, url: canonical, image, author, about: subjects,
    } : undefined,
  };
  return {
    canonical,
    description,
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
