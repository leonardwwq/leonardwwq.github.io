import { orderedProjects, describeProject, projectLinks } from '../../data/portfolio';
import { libraryCategories, getEntriesForCategory } from '../../data/library';
import { profile as source } from '../../data/profile';
import { finance } from '../../data/finance';
import theme from '../../styles/portfolio/index.css?inline';
import { mountMotion } from './motion';

const work = orderedProjects.map((x) => ({ slug: x.slug, ...describeProject(x), links: projectLinks(x) }));
const lib = libraryCategories.map((x) => ({ ...x, list: getEntriesForCategory(x.id) }));
const profile = { ...source, linkedin: source.social.linkedin };
const routes = {
  home: '/',
  work: '/work/',
  library: '/library/',
  news: '/news/',
  contact: '/contact/',
  about: '/about/',
  finance: '/work/prd-builder/asa-finance/',
};
function url(pg, idx = 0) {
  if (pg === 'case') return work[idx] ? '/work/' + work[idx].slug + '/' : routes.work;
  if (pg === 'read')
    return routes.library + '?entry=' + encodeURIComponent(lib[Math.floor(idx / 100)].list[idx % 100].id);
  return routes[pg];
}
function routeFor({ pathname, searchParams }) {
  const path = pathname.replace(/\/+$/, '') + '/';
  if (path === routes.library && searchParams.has('entry')) {
    const key = searchParams.get('entry');
    for (const [i, c] of lib.entries()) {
      const j = c.list.findIndex((entry) => entry.id === key);
      if (j !== -1) return { p: 'read', n: i * 100 + j };
    }
  }
  for (const [page, value] of Object.entries(routes)) if (path === value) return { p: page, n: 0 };
  const index = work.findIndex((x, i) => url('case', i) === path);
  return index < 0 ? null : { p: 'case', n: index };
}
let { p, n } = routeFor(new URL(location.href)) || { p: 'home', n: 0 };
let prefs;
try {
  prefs = JSON.parse(localStorage.getItem('leonard:preferences'));
} catch {}
let en = prefs?.en !== false,
  soft = !!prefs?.soft,
  day = !!prefs?.day,
  off = !!prefs?.off,
  revealObserver,
  dispose = () => {};
function sync() {
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(
    document.body,
  ).backgroundColor;
  try {
    localStorage.setItem('leonard:preferences', JSON.stringify({ en, soft, day, off }));
  } catch {}
}
const safe = (x) =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;')
    .replaceAll('>', '&gt;');
let news, newsRequest;
async function loadNews() {
  const host = document.getElementById('news-panel');
  try {
    newsRequest ??= fetch('/news/ai-news.json', { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw Error('News unavailable');
      return r.json();
    });
    const data = await newsRequest;
    if (!host.isConnected) return;
    const items = data.items
      .filter(
        (x) =>
          typeof x.category === 'string' &&
          typeof x.date === 'string' &&
          /^https?:\/\//i.test(x.url) &&
          x.title,
      )
      .sort((a, b) => b.date.localeCompare(a.date));
    if (!items.length) throw Error('Empty feed');
    news = { items, updated_at: String(data.updated_at || items[0].date) };
    host.innerHTML = filters();
    showFeed();
    document.querySelector('#filter').onchange = (e) => showFeed(e.target.value);
  } catch {
    newsRequest = null;
    if (!host.isConnected) return;
    host.innerHTML =
      '<button class="earlier">' + t('资讯暂时无法加载，点击重试', 'News unavailable · Retry') + '</button>';
    host.querySelector('button').onclick = loadNews;
  }
}
function start() {
  const style = document.createElement('style');
  style.textContent = theme;
  document.head.append(style);
  document.getElementById('static-theme')?.remove();
  render();
  sync();
  document.documentElement.classList.remove('starting');
  const hash = location.hash.slice(1);
  if (hash) {
    const category = lib.findIndex((c) => hash === 'topic-' + c.id);
    const target =
      category >= 0
        ? 'cat' + category
        : {
            results: 'solution',
            'other-title': 'others',
            'selected-title': 'selected',
            'intro-title': 'main',
          }[hash] || hash;
    requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ behavior: 'instant' }));
  }
}

const t = (zh, eng) => (en ? eng : zh),
  N = (i) => String(i + 1).padStart(2, '0'),
  rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
function projectSelector(i) {
  return `<div class="pager8 hub15" role="group" aria-label="${t('精选作品切换', 'Switch featured project')}"><button type="button" class="prev8" aria-label="${t('上一件作品', 'Previous project')}">${arr}</button><div class="switch15">${[0, 1].map((k) => `<button type="button" class="project15" aria-pressed="${i === k}"><small>${N(k)}</small>${title(k)}</button>`).join('')}</div><button type="button" class="next8" aria-label="${t('下一件作品', 'Next project')}">${arr}</button></div>`;
}

const glyphs = [
  'M0 0H24V65H79L66 82H0Z',
  'M0 0H79L75 17H23V32H71V48H23V65H80L68 82H0Z',
  'M14 0H86V68L72 82H0V14ZM24 18V64H62V18Z',
  'M0 0H25L63 47V0H85V82H62L22 33V82H0Z',
  'M0 82L24 0H67L90 82H65L61 66H27L23 82ZM32 49H56L48 17H41Z',
  'M0 0H84V41L70 52H62L87 82H58L33 50V39H60V17H24V82H0Z',
  'M0 0H71L86 15V68L72 82H0ZM24 18V64H62V18Z',
];
const word = `<svg viewBox="0 0 632 82" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><g transform="translate(18) skewX(-12)">${glyphs.map((d, i) => `<path transform="translate(${[0, 80, 164, 255, 343, 438, 530][i]})" d="${d}"/>`).join('')}</g></svg>`;
const brandMark = {
  svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 139 94" fill="currentColor" role="img" aria-label="WQ"><path d="M44 19L63 0H91L135 44L91 88H60L36 64H57L67 74H85L115 44L85 14H69L64 19Z"/><path d="M0 26H33L38 44L50 27H60L65 44L79 25H95L70 58H58L53 43L42 58H27L21 37Z"/><path d="M82 49H100L138 89H117Z"/></svg>',
};
const logo = `<span aria-label="WQ Leonard" role="img" class="logo">${brandMark.svg}${word}</span>`;
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
function mode() {
  return soft ? t('护眼', 'Soft') : day ? t('日间', 'Day') : t('暗夜', 'Night');
}
function header() {
  return `<a class="skip" href="#main">${t('跳到正文', 'Skip to content')}</a><header id="top"><div class="wrap nav">${a('home', logo, 0, 'brand')}<nav>${['work', 'library', 'news', 'about', 'contact'].map((v, i) => a(v, '<small>' + N(i) + '</small>' + t(['作品', '思考', '资讯', '关于', '联系'][i], ['Work', 'Notes', 'News', 'About', 'Contact'][i]), 0, (p === 'case' || p === 'finance' ? 'work' : p === 'read' ? 'library' : p) === v ? 'active' : '')).join('')}</nav><div class="tools"><button id="lang" aria-label="切换语言 Switch language"><span class="${en ? '' : 'here'}">中</span>/<span class="${en ? 'here' : ''}">EN</span></button><button id="mode" aria-label="${t('切换主题', 'Switch theme')}">${themesvg}<span>${mode()}</span></button><button id="fx" aria-label="${t('切换动态效果', 'Toggle motion')}"><i></i><i></i><i></i><i></i><i></i></button></div></div></header>`;
}
function hero() {
  return `<section class="hero">
<div class="wrap stage">
<div class="portrait" aria-hidden="true"><img fetchpriority="high" src="/visuals/signal.webp" alt=""><img src="/visuals/signal.webp" alt=""><img src="/visuals/signal.webp" alt=""></div>
<canvas id="pixels" aria-hidden="true"></canvas>
<div class="who">
<div class="by"><i></i>PORTFOLIO <b>//</b> ${new Date().getFullYear()}</div>
<h1 aria-label="Leonard">${word}<i>${word}</i><b>${word}</b></h1>
<h2>${t('王伟权', 'Weiquan Wang')} <em>/</em> ${t('AI 产品经理', 'AI Product Manager')}</h2>
<p>${t('曾负责数据与业务平台的产品设计。<br>现在专注于 AI 助手、智能体工作台和 AI 角色。', 'I built data and business platforms. Now I design AI assistants, agent workspaces and interactive AI characters.')}</p>
<div class="actions"><a class="action" href="#selected">${t('精选作品', 'View work')} ${arr}</a>${a('contact', t('联系我', 'Contact') + ' <span>↗</span>')}</div></div>
<div class="reticle" aria-hidden="true"><b>+</b><b>+</b><b>+</b><b>+</b></div>
<div class="strip"><a href="#selected"><b>↓</b> SCROLL</a><div></div><span>BEIJING <b>//</b> <time></time></span></div></div></section>`;
}
function section(zh, us, right = '') {
  return `<div class="sect"><h2>${echo(t(zh, us))}</h2><span class="micro">${t(us.toUpperCase(), '')}</span>${right}</div>`;
}
const echo = (x) => `<span class="echo" data-echo="${safe(x)}">${x}</span>`;
function fileTag(i) {
  return `<b class="fileTag">${N(i)}</b><i></i>${i === 0 ? 'ASA / AI' : i === 1 ? 'AGENT / IDE' : 'PROJECT'}`;
}
function cover(i) {
  return `<div class="device" aria-hidden="true"><div class="target"></div><div class="parts">${rep(3, () => `<img fetchpriority="low" draggable="false" src="/visuals/module${i}.webp" alt="">`)}</div><div class="sight"></div><div class="sweep"></div><div class="scale"></div><span class="bottom">${i === 0 ? 'AI COPILOT' : 'AGENT LAB'} <i></i></span><span class="cross">+</span><span class="cross">+</span></div>`;
}
function feature(i) {
  return `<article class="feat reveal tone${i}"><a class="poster" aria-label="${title(i)}" href="${url('case', i)}">${cover(i)}<span class="goCase" aria-hidden="true">↗</span></a><div class="info"><div class="unit">${fileTag(i)}<span>${status(i)}</span></div><h3>${a('case', echo(title(i)), i)}</h3><p>${desc(i)}</p>${!i ? `<div class="respons">${t(work[i].role, 'Product lead · Product strategy, interaction design and delivery')}</div>` : `<small>${t(work[i].note, 'A browser simulation for testing the workflow, without live models or tools.')}</small>`}<div class="links">${a('case', t('项目详情', 'Case study') + ' ' + arr, i, 'readmore')}${links(i)}</div></div></article>`;
}
function returnLink() {
  let r = history.state?.origin;
  return r
    ? `<a class="return" href="${url(r.p, r.n)}">← ${r.p === 'home' ? t('返回首页作品', 'Back to home') : t('返回作品列表', 'Back to work')}</a>`
    : a('work', t('← 全部作品', '← All work'));
}

const a = (pg, txt, idx = 0, cl = '') => `<a class="${cl}" href="${url(pg, idx)}">${txt}</a>`;
const out = (u, txt) => `<a href="${u}" target="_blank" rel="noopener">${txt} ↗</a>`;
const arr = `<svg class="arr" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12H24M14 2l10 10-10 10"/></svg>`;
const themesvg = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/></svg>`;
function footer() {
  return (
    onward() +
    `<footer><div class="wrap"><div class="end"><div><div class="micro">${t('联系我', 'GET IN TOUCH')}</div><h2>${t('有想进一步了解的作品，<br>欢迎聊聊。', 'Curious about a project?<br>Let’s talk.')}</h2></div><a class="mail" href="mailto:${profile.contact.email}">${profile.contact.email} ${arr}</a></div><div class="base">${logo} <span>© ${new Date().getFullYear()} ${t('王伟权', 'Weiquan Wang')}</span> ${a('contact', t('联系方式', 'Contact'))}<a href="#top">${t('回到顶部', 'Back to top')} ↑</a></div></div></footer>`
  );
}
const english = [
  'AI Copilot',
  'Agent Lab',
  'DSH Cultivation',
  'DSH Tavern',
  'ASA Ad Platform',
  'PRD Builder',
  'Bobo Weibo Analytics',
  'Codex Subscription Lite',
  'TopSocial Analytics',
  'ASO Self-Service Platform',
  'AI Ad Copy Assistant',
  'Ad Assistant',
  'Trending Search',
  'Installment Credit Platform',
  'Mini Program Store',
  'Community Operations SaaS',
];
const summaries = [
  'An AI assistant built into the ad platform. It handles the full campaign workflow with human-in-the-loop authorization.',
  'A prototype workspace for building and using AI tools through configuration.',
  'A plugin that lets AI characters develop relationships through shared experiences.',
  'A D&D-style text adventure where AI characters bring their own perspectives to a scripted story.',
  'A platform for Apple Search Ads agencies that brings together campaigns, analytics and credit risk.',
  'A skill that guides AI through writing product requirements based on the complexity of each request.',
  'Weibo creator discovery and campaign analysis for brands.',
  'An unofficial fork for connecting Codex subscriptions to DSH.',
  'Cross-platform creator analytics, ordering and campaign delivery.',
  'A self-service storefront for purchasing and tracking ASO services.',
  'A Weibo copywriting tool informed by creator profiles and brand requirements.',
  'Bulk collection and export of cross-platform ad data, priced per record.',
  'Cross-platform search and tracking of historical trending topics.',
  'A credit application and review platform for installment loans.',
  'A WeChat mini program for corporate procurement and fulfillment.',
  'A SaaS prototype for member management, outreach and events.',
];
const states = [
  'Live internally',
  'Local browser simulation',
  'Open-source plugin',
  'Working prototype',
  'Business platform',
  'Open-source tool',
  'Previously commercial',
  'Unofficial fork',
  'Business platform',
  'Business platform',
  'Previously commercial',
  'Previously commercial',
  'Previously commercial',
  'Business system',
  'Prototype delivered',
  'Internship prototype',
];
const title = (i) => t(work[i].title, english[i] || work[i].title),
  desc = (i) => t(work[i].summary, summaries[i] || work[i].summary),
  status = (i) => t(work[i].status, states[i] || work[i].status);
function link(u, txt) {
  if (u.startsWith('/work/'))
    return u.includes('/asa-finance')
      ? a('finance', txt + ' →')
      : a(
          'case',
          txt + ' →',
          work.findIndex((x) => u.endsWith(x.slug)),
        );
  return out(u, txt);
}
function links(i, all = false) {
  return work[i].links
    .map(({ path, label }, j) => {
      if (i > 1 && j && !all && !path.includes('github.com')) return '';
      let short = [
        ['ASA 原型', '架构图', 'ASA 平台'],
        ['工作台', '配置端', 'GitHub'],
        ['GitHub'],
        ['GitHub'],
        ['平台原型'],
        ['财务 PRD', 'GitHub'],
      ];
      let trans = [
        ['ASA prototype', 'Architecture', 'ASA platform'],
        ['Workspace', 'Admin', 'GitHub'],
        ['GitHub'],
        ['GitHub'],
        ['Prototype'],
        ['Finance PRD', 'GitHub'],
      ];
      return link(
        path,
        t(
          short[i]?.[j] || label,
          trans[i]?.[j] || (path.includes('github.com') ? 'GitHub' : j ? label : 'Prototype'),
        ),
      );
    })
    .join('');
}
function pagehead(zh, us, subtitle = '', label = '') {
  return `<div class="head"><div class="micro">${label || t(us.toUpperCase(), 'LEONARD / ' + us.toUpperCase())}</div><h1>${echo(t(zh, us))}</h1>${subtitle ? '<p>' + subtitle + '</p>' : ''}</div>`;
}
function facts(i) {
  let x = work[i];
  return `<div class="facts"><div><small>${t('项目状态', 'Status')}</small>${status(i)}</div>${x.role ? `<div><small>${t('当时职责', 'Role at the time')}</small>${i === 0 ? t(x.role, 'Product lead · Product strategy, interaction design and delivery') : x.role}</div>` : ''}</div>`;
}
const engSections = [
  [
    {
      paragraphs: [
        'Campaign managers relied on repeated trial and error. They could review only so much data and adjust bids only so often. Lessons from one manager’s experiments rarely carried over to the next campaign.',
      ],
    },
    {
      paragraphs: [],
      points: [
        ['Reusable analysis', 'Save analytical methods and lessons from past trials for future tasks.'],
        ['Flexible scheduling', 'Run monitoring on a schedule or trigger an optimization on demand.'],
        [
          'End-to-end tools',
          'Give the assistant the tools to carry out actions across the entire campaign workflow.',
        ],
        [
          'Actions and outcomes',
          'Connect every change to its subsequent results so the team can review and refine its approach.',
        ],
      ].map(([title, text]) => ({ title, text })),
      closing:
        'Campaign managers retain the authority to approve execution through a human-in-the-loop workflow.',
    },
  ],
  [
    {
      paragraphs: [
        'Every AI tool needed its own entry point, input form and results page. Users had to move results manually between disconnected tools.',
      ],
    },
    {
      paragraphs: [
        'Inspired by DSH’s “Everything is a plugin” philosophy, Agent Lab separates capabilities from the workspace.',
      ],
      points: [
        ['Common definitions', 'Define agents, functions, inputs and result templates consistently.'],
        ['Configuration', 'Generate forms and results from settings in the admin view.'],
        ['Reusable results', 'Use the output of an earlier task as the input to another.'],
        ['Execution traces', 'Record requests, outputs, traces and quota changes.'],
      ].map(([title, text]) => ({ title, text })),
    },
  ],
];
const bodylinks = (s) =>
  s.replace(
    /href="\/work\/([^"]+)"/g,
    (_, v) =>
      'href="' +
      (v.includes('asa-finance')
        ? url('finance')
        : url(
            'case',
            work.findIndex((x) => x.slug === v),
          )) +
      '"',
  );
function project() {
  let x = work[n],
    next = (n + 1) % work.length,
    sections = en && n < 2 ? engSections[n] : x.sections;
  return `<div class="back">${returnLink()}<i class="rail"></i><span>${N(n)} / ${work.length}</span></div><div class="casehead"><div class="brief"><div class="unit">${fileTag(n)}<span>${t('项目详情', 'CASE STUDY')}</span></div><h1>${echo(title(n))}</h1><p>${desc(n)}</p>${facts(n)}<div class="links">${links(n, true)}</div></div>${n < 2 ? cover(n) : glyphPanel(n)}</div>
${x.note ? `<div class="hint">${en && n < 2 ? ['Open the shared ASA prototype and select “召唤小伙” at the top of the navigation page. The prototype shows the interface. See the architecture diagram for tool calls and approvals.', 'This local simulation demonstrates configuration and usage. It is not connected to live models or tools.'][n] : x.note}</div>` : ''}
${n === 0 ? `<details class="evidence"><summary>${t('站内预览 · ASA 交互原型与架构图', 'Preview · ASA prototype and architecture')}</summary><div><a href="/visuals/asa.png" target="_blank"><img loading="lazy" src="/visuals/asa.png" alt="ASA"><small>${t('原型局部 · 召唤小伙', 'Prototype detail · 召唤小伙')} ↗</small></a><a href="/visuals/arch.png" target="_blank"><img loading="lazy" src="/visuals/arch.png" alt="AI Copilot"><small>${t('完整架构图', 'Full architecture')} ↗</small></a></div></details>` : ''}
<div class="essay"><aside><div class="tocLabel">INDEX <b>//</b></div>${en && n >= 2 ? '<small>Original text · 简体中文</small>' : ''}<a href="#problem">01　${t('核心问题', 'Problem')}</a><a href="#solution">02　${t('产品方案', 'Solution')}</a></aside><div class="prose">${sections.map((s, j) => `<section id="${j ? 'solution' : 'problem'}"><h2><em>${N(j)}</em>${echo(j ? t('产品方案', 'Solution') : t('核心问题', 'Problem'))}</h2>${s.paragraphs.map((v) => '<p>' + bodylinks(v) + '</p>').join('')}${(s.points || []).map((pt, k) => `<div class="point"><span>${N(k)}</span><div><h3>${pt.title}</h3><p>${bodylinks(pt.text)}</p></div></div>`).join('')}${s.closing ? `<blockquote>${s.closing}</blockquote>` : ''}</section>`).join('')}</div></div><div class="next">${returnLink()}${a('case', t('下一件', 'Next') + '　' + title(next) + ' ' + arr, next)}</div>`;
}
const topics = ['Artificial Intelligence', 'User Research', 'Decision Research', 'Research Notes'];
function library() {
  return (
    mast(
      '02',
      'READING　//　NOTES',
      '阅读与思考',
      'Reading notes',
      t('一些阅读笔记，以及关于产品、技术与人的思考。', 'Notes on products, technology and people.'),
      'book',
    ) +
    `<div class="topics">${lib.map((c, i) => `<a href="#cat${i}">${t(c.title, topics[i])} <sup>${c.list.length}</sup></a>`).join('')}</div>${lib
      .map(
        (c, i) =>
          `<section class="group" id="cat${i}"><h2><em>${N(i)}</em>${echo(t(c.title, topics[i]))}</h2><div>${c.list
            .map(
              (e, j) =>
                `<details class="book" ${i < 3 ? 'name="set' + i + '"' : ''} ${(i === 0 && !j) || i === 3 ? 'open' : ''} ${j >= 3 ? 'hidden' : ''}><summary><div><h3>${e.title}${e.featured ? '<b> ' + t('精选', 'Pick') + '</b>' : ''}</h3><small>${e.author} ${e.year ? ' · ' + e.year : ''}</small></div><time>${e.updatedAt}</time></summary><div>${e.thoughts
                  .split('\n\n')
                  .map((v) => '<p>' + v + '</p>')
                  .join(
                    '',
                  )}<div class="links">${a('read', t('专注阅读', 'Read note') + ' →', i * 100 + j)}${e.link ? out(e.link.href, e.link.label) : ''}</div></div></details>`,
            )
            .join(
              '',
            )}${c.list.length > 3 ? `<button class="earlier" data-count="${c.list.length - 3}">${t('展开更早', 'Earlier')} (${c.list.length - 3}) ＋</button>` : ''}</div></section>`,
      )
      .join('')}`
  );
}
function reader() {
  let i = Math.floor(n / 100),
    e = lib[i].list[n % 100],
    trans = en && e.id === 'lit-human-ai-collaborative-decision',
    txt = trans
      ? [
          'How do people distribute attention and trust? How does algorithmic advice shape bias? These questions help define who is responsible and what people can control when working with AI.',
          'This connects directly to my work on advertising agents and campaign platforms. I want the system to support judgment while leaving people free to accept or reject its advice. The full argument is in my Zhixi mind map.',
        ]
      : e.thoughts.split('\n\n');
  return `<div class="back">${a('library', t('← 阅读与思考', '← Reading notes'), 0, 'return')}<i class="rail"></i><span>${t(lib[i].title, topics[i])}</span></div><article class="reader"><div class="micro">${t('王伟权　/　阅读笔记', 'WEIQUAN WANG　/　READING NOTES')}</div><h1>${echo(trans ? 'Human–AI decision-making through a psychological lens' : e.title)}</h1><small>${e.author === '阅读笔记' ? '' : e.author + '　·　'}${t('更新于', 'Updated')} ${e.updatedAt}</small><div class="text">${txt.map((v, k) => `<p>${v.replace('保留采纳与否决空间', '<mark>保留采纳与否决空间</mark>').replace('accept or reject its advice', '<mark>accept or reject its advice</mark>')}</p>`).join('')}</div>${e.link ? out(e.link.href, i === 3 ? t('打开知犀思维导图', 'View the Zhixi mind map') : e.link.label) : ''}</article>`;
}

function about() {
  return `<div class="bio"><div>${mast('04', 'ABOUT　//　AI PRODUCT MANAGER', '关于我', 'About me', t('我是王伟权，现居北京，目前已离职。', 'I’m Weiquan Wang. I live in Beijing and have left my previous role.'))}<p>${t(profile.background.positioning, 'I was a product lead at 伙伴云, responsible for the ASA ad platform, the ASO ordering platform and an internal AI Copilot. Earlier, I worked on financial systems and influencer analytics at 闻博大数据 and 尚诚同力.')}</p><p>${t(profile.background.trajectory, 'My open-source AI projects explore how characters remember shared experiences and sustain interactions. I’m studying for a master’s in applied psychology at Central University of Finance and Economics, focusing on human–AI decisions and how people use AI advice.')}</p></div>${illustration('agent7', 'signal')}</div>${approach()}${section('教育经历', 'Education')}${profile.education.map((e, i) => `<div class="edu"><time>${e.period}</time><h3>${t(e.school, ['Central University of Finance and Economics', 'Dongguan University of Technology', 'Fo Guang University, Taiwan'][i])}</h3><p>${t(e.degree, ['Applied Psychology · Part-time master’s', 'Industrial Design · Bachelor’s', 'Visual Communication · Exchange'][i])}</p></div>`).join('')}`;
}
function materials() {
  return (
    `<div class="back">${a('case', '← PRD Builder', 5)}</div>` +
    pagehead(
      'ASA 财务系统 PRD',
      'ASA Finance PRD',
      t(
        '使用 PRD Builder Skill 完成的实际业务需求产出，覆盖 ASA 财务系统 13 个模块的 PRD、机器可读规格与评审材料。',
        'Real deliverables for 13 modules, produced with PRD Builder. Original documents in Chinese.',
      ),
      'PRD BUILDER　/　ASA',
    ) +
    `<div class="links">${a('case', 'ASA 平台项目说明 →', 4)}${out('/prototypes/ASA智能投放平台/index.html#p=费用管理', '财务业务原型')}${out('/prototypes/ASA智能投放平台/财务系统PRD/index.md', '版本总纲')}</div><div class="hint">建议先看「费用管理」「账单与结算单」和「利润中心」的评审版，从充值、规则快照到收款和毛利核算，查看同一套规则如何跨模块衔接。</div>` +
    finance
      .map(
        ([path, label, body], i) =>
          `<div class="module"><em>${N(i)}</em><h3>${label}</h3><p>${body}</p><div class="links">${['review.html', 'PRD.md', 'spec.yaml'].map((v, k) => out('/prototypes/ASA智能投放平台/财务系统PRD/' + path + '/' + v, ['评审版', 'PRD', '规格'][k])).join('')}</div></div>`,
      )
      .join('')
  );
}
const categoryLabel = (s) =>
  en
    ? s
        .split('/')
        .map(
          (k) =>
            ({
              安全: 'Safety',
              技术: 'Technology',
              产业: 'Industry',
              产品: 'Products',
              政策: 'Policy',
              大模型: 'Large models',
              研究: 'Research',
              硬件: 'Hardware',
              模型: 'Models',
              国内: 'China',
              版权: 'Copyright',
              学术: 'Academia',
              融资: 'Funding',
              科研: 'Science',
              治理: 'Governance',
              职场: 'Work',
              行业: 'Business',
              基建: 'Infrastructure',
              人机协同: 'Human–AI collaboration',
              具身智能: 'Embodied AI',
              重磅: 'Top stories',
              芯片: 'Chips',
              其他: 'Other',
              AI应用: 'AI applications',
              自动驾驶: 'Autonomous driving',
              开发者: 'Developers',
              隐私: 'Privacy',
              工具: 'Tools',
            })[k] || k,
        )
        .join(' / ')
    : s;
function feed() {
  return (
    mast(
      '03',
      'AI　//　NEWS',
      '资讯',
      'News',
      t(
        '模型、产品与研究的相关进展，留作日常参考。',
        'Updates on models, products and research. Articles in Chinese.',
      ),
    ) + `<div id="news-panel" role="region"><p role="status">${t('正在加载资讯…', 'Loading news…')}</p></div>`
  );
}
function filters() {
  return `<div class="topics"><small>${t('更新于 ', 'UPDATED ') + safe(news.updated_at.slice(0, 10))}</small><label>${t('分类', 'Category')}　<select id="filter">${['', ...new Set(news.items.map((x) => x.category))].map((s) => `<option value="${safe(s)}">${safe(categoryLabel(s)) || t('全部', 'All')}</option>`).join('')}</select></label></div><div id="feed"></div><button class="earlier" id="more">${t('查看更多', 'Earlier')} ＋</button>`;
}
function showFeed(filter = '', count = 4) {
  let dt = '',
    list = news.items.filter((x) => !filter || x.category === filter);
  document.querySelector('#feed').innerHTML = list
    .slice(0, count)
    .map((x) => {
      let head = x.date !== dt;
      dt = x.date;
      return `<article class="story"><time>${head ? safe(dt) : ''}</time><div><small>${safe(categoryLabel(x.category))}　/　${safe(x.source)}</small><h2>${out(safe(x.url), safe(x.title))}</h2><p>${safe(x.summary)}</p>${x.remark ? '<blockquote>' + safe(x.remark) + '</blockquote>' : ''}</div></article>`;
    })
    .join('');
  let more = document.querySelector('#more');
  more.hidden = count >= list.length;
  more.onclick = () => showFeed(filter, count + 8);
}
function render() {
  window.onscroll = null;
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  document.body.className = p + (soft ? ' soft' : day ? ' day' : '') + (en ? ' en' : '');
  document.body.innerHTML =
    header() +
    `<main id="main" class="${p === 'home' ? '' : 'wrap'}" tabindex="-1">${{ home, work: archive, case: project, library, read: reader, about, contact, finance: materials, news: feed }[p]()}</main>` +
    footer();
  find('nav .active')?.setAttribute('aria-current', 'page');
  activate();
  mountReveals();
  bindPageControls();
  mountTouch();
  textInterference();
  dispose = mountMotion({ t, swipe, find, reduced, dispose });
  if (p === 'news') loadNews();
  document.querySelector('#lang').onclick = () => {
    remember();
    let y = scrollY,
      open = [...document.querySelectorAll('details')].map((z) => [z.open, z.hidden]);
    en = !en;
    render();
    document.querySelectorAll('details').forEach((z, i) => ([z.open, z.hidden] = open[i]));
    window.scrollTo({ top: y, behavior: 'instant' });
    document.querySelector('#lang').focus({ preventScroll: true });
    sync();
  };

  function activate() {
    dispose();
    const $ = (s) => document.querySelector(s),
      fx = $('#fx'),
      canvas = $('#pixels'),
      b = document.body,
      hero = $('.hero'),
      stage = $('.stage'),
      face = $('.portrait'),
      label = $('.who h1');
    let active = true,
      raf = 0,
      clock,
      io,
      ro,
      x = 0,
      y = 0,
      px = -1e4,
      py = 0,
      particles = [],
      ctx,
      w,
      h,
      dpr,
      last = 0,
      disabled,
      burst = 0,
      next = 0;
    function set() {
      disabled = off || reduced.matches;
      b.classList.toggle('noFX', disabled);
      fx.setAttribute('aria-pressed', !disabled);
      fx.disabled = reduced.matches;
      fx.title = reduced.matches
        ? t('已跟随系统减少动态效果', 'Reduced motion by system')
        : disabled
          ? t('开启动效', 'Enable motion')
          : t('暂停动效', 'Pause motion');
      if (disabled && face) face.style.transform = '';
      run();
    }
    function run() {
      cancelAnimationFrame(raf);
      if (canvas && w) {
        draw(0);
        if (active && !disabled && !document.hidden) raf = requestAnimationFrame(drawFrame);
      }
    }
    function drawFrame(now) {
      if (now - last > 31) {
        draw(Math.min(50, now - last));
        last = now;
      }
      raf = requestAnimationFrame(drawFrame);
    }
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      const colors = day && !soft ? ['#006570', '#38208b', '#364469'] : ['#23f6ff', '#f8fd23', '#e3fffb'];
      for (let s of particles) {
        if (dt) {
          let dx = s.x - px,
            dy = s.y - py,
            D = dx * dx + dy * dy;
          if (D < 16500) {
            let force = (1 - D / 16500) * 0.07;
            s.vx += dx * force;
            s.vy += dy * force;
          }
          s.phase += dt * 0.0015;
          s.x += s.vx + dt * (0.012 * s.speed + 0.017 * Math.cos(s.phase));
          s.y += s.vy + dt * (-0.009 * s.speed + 0.025 * Math.sin(s.phase * 0.8));
          s.vx *= 0.84;
          s.vy *= 0.84;
          if (s.y < 0 || s.x > w || s.x < 0 || s.y > h) {
            s.x = Math.random() * w;
            s.y = h;
            s.vx = s.vy = 0;
          }
        }
        ctx.globalAlpha =
          s.a *
          (0.78 + 0.22 * Math.cos(s.phase)) *
          (s.x < w * 0.44 && s.y > h * 0.18 && s.y < h * 0.8 ? 0.24 : 1);
        ctx.fillStyle = colors[s.c];
        ctx.fillRect(s.x, s.y, s.l, s.size);
      }
      if (dt) {
        let inZone = px > w * 0.44;
        x += ((inZone ? (px / w - 0.7) * 22 : 0) - x) * 0.11;
        y += ((inZone ? (py / h - 0.5) * 14 : 0) - y) * 0.12;
        face.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      }
    }
    function resize() {
      let seed = 38493,
        rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      dpr = Math.min(2, devicePixelRatio);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      particles = Array.from({ length: Math.min(265, Math.round((w * h) / (w < 740 ? 2670 : 4700))) }, () => {
        let size = rand() * 1.8 + 0.55;
        return {
          phase: rand() * 7,
          x: rand() * w,
          y: rand() * h,
          c: rand() < 0.68 ? 0 : rand() < 0.6 ? 1 : 2,
          a: 0.22 + rand() * 0.65,
          l: rand() < 0.14 ? rand() * 13 + 2 : size,
          size,
          speed: rand() * 0.9 + 0.15,
          vx: 0,
          vy: 0,
        };
      });
      run();
    }
    function strike() {
      if (disabled || performance.now() < next) return;
      next = performance.now() + 700;
      label.classList.add('done');
      hero.classList.add('strike');
      burst = setTimeout(() => hero.classList.remove('strike'), 340);
    }
    if (canvas) {
      const update = () =>
        ($('.strip time').textContent = new Date().toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Shanghai',
          hour12: false,
        }));
      update();
      clock = setInterval(update, 1000);
      hero.onpointermove = (e) => {
        let r = canvas.getBoundingClientRect();
        px = e.clientX - r.left;
        py = e.clientY - r.top;
      };
      hero.onpointerdown = hero.onpointermove;
      hero.onpointerleave = () => (px = -10000);
      hero.onpointerup = (e) => {
        if (e.pointerType !== 'mouse') px = -10000;
      };
      label.onpointerenter = face.onpointerenter = strike;
      label.onpointerdown = face.onpointerdown = strike;
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
      io = new IntersectionObserver((es) => {
        active = es[0].isIntersecting;
        run();
      });
      io.observe(hero);
    }
    set();
    document.addEventListener('visibilitychange', run);
    reduced.addEventListener('change', set);
    fx.onclick = () => {
      off = !off;
      set();
      sync();
    };
    $('#mode').onclick = () => {
      let wasDay = day;
      day = !day && !soft;
      soft = wasDay;
      b.classList.toggle('soft', soft);
      b.classList.toggle('day', day);
      $('#mode span').textContent = mode();
      run();
      sync();
    };
    dispose = () => {
      cancelAnimationFrame(raf);
      clearInterval(clock);
      clearTimeout(burst);
      io?.disconnect();
      ro?.disconnect();
      reduced.removeEventListener('change', set);
      document.removeEventListener('visibilitychange', run);
    };
  }

  document.querySelectorAll('[data-count]').forEach(
    (btn) =>
      (btn.onclick = () => {
        let u = btn.previousElementSibling.hidden;
        btn.parentNode.querySelectorAll('details:nth-of-type(n+4)').forEach((el) => (el.hidden = !u));
        btn.textContent =
          (u ? t('收起更早', 'Collapse') : t('展开更早', 'Earlier')) +
          ' (' +
          btn.dataset.count +
          ') ' +
          (u ? '−' : '＋');
      }),
  );
  revealObserver?.disconnect();
  let obs = (revealObserver = new IntersectionObserver(
    (items) =>
      items.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          obs.unobserve(e.target);
        }
      }),
    { threshold: 0.04 },
  ));
  document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));
  if (p === 'case') {
    let on = () =>
      document
        .querySelector('.essay')
        ?.classList.toggle(
          'second',
          document.querySelector('#solution').getBoundingClientRect().top < innerHeight * 0.42,
        );
    window.onscroll = on;
    on();
  }
}
const find = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
let routeBusy = false,
  routeSerial = 0,
  progressObserver;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
history.scrollRestoration = 'manual';
function memory() {
  let cyan = '#69feff',
    white = '#dbffff',
    yellow = '#f2ff31';
  const bar = (x, y, w, h, fill = cyan) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  function page(i) {
    let data = [
      [-151, -102, -12],
      [-7, -126, 0],
      [139, -108, 11],
    ][i];
    let body = `<path d="M-64 -90H46L64 -72V78L52 90H-64Z" fill="url(#folio)" stroke="#19effb" stroke-width="2.8"/>
<path d="M-55 -54V-82H-28M27 82H49L56 75V39" stroke="#cfffff" stroke-width="2"/>
${bar(-46, -70, 12, 7, yellow)}${bar(-29, -70, 42, 7)}${bar(-46, -51, 92, 1.7, white)}
<text x="20" y="-62" font-family="Arial" font-style="italic" font-size="15" font-weight="900" fill="white">${N(i)}</text>
${rep(4, (j) => bar(-46, -37 + j * 10, [78, 88, 69, 80][(i + j) % 4], j === 0 ? 4 : 3, j === 0 ? white : cyan))}
<path d="M-45 12H46V52H-45Z" fill="#072638" stroke="#12cbd6" stroke-width="1"/>
${i === 0 ? rep(17, (j) => bar(-40 + 5 * j, 46 - 9 - ((j * 13) % 21), 3, 9 + ((j * 13) % 21))) : i === 1 ? `<path d="M-40 36H-29L-23 28L-17 43L-10 16L-3 39L3 29L13 31L22 19L28 35H40" stroke="#a4ffff" stroke-width="2.6"/>` : rep(4, (j) => bar(-39, 18 + 8 * j, [75, 52, 71, 63][j], 3))}
${rep(19, (j) => bar(-45 + j * 4, 65, (j % 3) + 1, 9))}${bar(36, 65, 10, 9, yellow)}
<path d="M-67 35v35M67 -61V-9" stroke="white" stroke-width="3"/>`;
    return `<g class="page9 sheet${i}" style="--dx:${data[0]}px;--dy:${data[1] - 62}px;--tilt:${data[2]}deg">
<g transform="translate(356 300) matrix(.95 -.134 .18 1 0 0)">${body}</g></g>`;
  }
  return `<button type="button" class="art7 sectionArt drive9 scene9" aria-label="${t('重播电子页收进存储卡', 'Replay memory card sequence')}">
<span class="axis"></span>
<span class="stage9">
<img class="media9" src="/visuals/memory.webp" alt="" draggable="false">
<svg class="film9" viewBox="0 0 700 472" fill="none" aria-hidden="true">
<defs>
<linearGradient id="folio" x1=".05" y1="0" x2=".53" y2="1"><stop stop-color="#087889"/><stop offset=".45" stop-color="#023646" stop-opacity=".82"/><stop offset="1" stop-color="#00a0a9" stop-opacity=".29"/></linearGradient>
<linearGradient id="trail9" x1="0" x2="0" y2="1"><stop stop-color="#0fffff" stop-opacity="0"/><stop offset="1" stop-color="#03eeff" stop-opacity=".66"/></linearGradient>
<radialGradient id="pulse9"><stop stop-color="white"/><stop offset=".18" stop-color="#bfffff"/><stop offset=".5" stop-color="#00ecff" stop-opacity=".64"/><stop offset="1" stop-color="#00d5fc" stop-opacity="0"/></radialGradient>
</defs>
<g class="beams9">
<path d="M110 137L338 303L380 297L573 93Z" fill="url(#trail9)"/>
${rep(22, (k) => `<path d="M${134 + k * 20} ${121 - (k % 4) * 14}L${333 + k * 2.4} 299" stroke="url(#trail9)" stroke-width="${k % 4 === 1 ? 2 : 0.85}"/>`)}
</g>
${page(0) + page(2) + page(1)}
<g transform="translate(362 302) rotate(-8)">
<ellipse rx="89" ry="31" fill="url(#pulse9)" class="flash9"/>
<path class="pin9" d="M-35 0H35M-11 8H11M0 -7V6" stroke="#aeffff" stroke-width="2"/>
</g></svg></span></button>`;
}
function transmission(root) {
  const face = root.querySelector('.visual11'),
    image = face.querySelector('img');
  let screen = document.createElement('div');
  screen.className = 'monitor12';
  screen.setAttribute('aria-hidden', 'true');
  screen.innerHTML = `<svg class="light12" viewBox="0 0 1000 1000"><path class="seal12" d="M218 433L394 390L222 449Z" fill="#032449"/><g class="beam12"><path fill="#ffca11" d="M219 432L392 391L222 451Z"/><path fill="#fffda2" d="M222 435L387 393L224 447Z"/></g></svg>`;
  face.insertBefore(screen, image);
  screen.prepend(image);
  image.removeAttribute('alt');
  image.alt = '';
  for (let i = 0; i < 2; i++) {
    let layer = screen.cloneNode(true);
    layer.classList.add('broken12', 'stripe' + i);
    face.append(layer);
  }
  const video = root.querySelector('.video11');
  let noise = document.createElement('div');
  noise.className = 'snow12';
  video.insertBefore(noise, video.querySelector('.live11'));
  const peaks = [
    [130, 90, 0.56],
    [330, 116, 0.98],
    [500, 86, 0.57],
    [770, 130, 0.88],
    [1140, 102, 0.92],
    [1350, 131, 0.55],
    [1530, 94, 0.76],
    [2250, 98, 0.67],
    [2460, 113, 0.98],
    [2650, 112, 0.71],
    [2980, 160, 0.89],
    [3300, 102, 0.42],
    [3500, 128, 0.9],
    [4010, 120, 0.8],
    [4230, 115, 0.54],
    [4410, 89, 0.92],
    [4620, 157, 0.75],
    [5450, 110, 0.73],
    [5660, 123, 1],
    [5970, 95, 0.67],
    [6160, 173, 0.94],
    [6460, 143, 0.6],
    [6830, 183, 0.84],
  ];
  let old = -1,
    band = -2;
  return (ms, still) => {
    let time = ms - 2420,
      now = still || time < 0 ? 0 : time % 7350,
      beat = still ? 0.48 : 0.04;
    if (!still)
      for (let [mid, length, gain] of peaks) {
        let t = (now - mid) / length;
        if (Math.abs(t) < 2.7) beat += Math.exp(-t * t * 1.8) * gain;
      }
    beat = Math.min(1, beat);
    face.style.setProperty('--power', beat.toFixed(3));
    let k = Math.floor(now / 88);
    if (k !== old) {
      noise.style.backgroundPosition = ((k * 31) % 197) + 'px ' + ((k * 79) % 217) + 'px';
      old = k;
    }
    let spur =
      now > 1760 && now < 1920
        ? now - 1760
        : now > 4790 && now < 4920
          ? now - 4790
          : now > 7050 && now < 7110
            ? now - 7050
            : -1;
    let b = spur < 0 ? -1 : Math.floor(spur / 42);
    if (b !== band) {
      face.dataset.noise = b;
      band = b;
      noise.classList.toggle('jump12', b >= 0);
    }
  };
}
function textInterference() {
  let timer,
    prev = dispose,
    last = null,
    track = null;
  const queue = () => {
    timer = setTimeout(flash, 2900 + Math.random() * 4700);
  };
  function flash() {
    queue();
    if (
      document.hidden ||
      document.body.classList.contains('noFX') ||
      document.getElementById('curtain') ||
      !window.getSelection().isCollapsed ||
      matchMedia('(prefers-reduced-motion:reduce)').matches
    )
      return;
    let choices = [
      ...document.querySelectorAll(
        'main .echo,main .who h2,main .by,main .micro,main .unit .fileTag,main .channel small,main .story h2 a,.base span:not(.logo),.entry h3,main .piece h3,main .ways small,.onward b',
      ),
    ].filter((el) => {
      if (
        el === last ||
        el.closest('.prose,.reader,.hit,:focus-visible,.links') ||
        el.querySelector('svg,.echo') ||
        !el.textContent.trim() ||
        el.matches(':hover')
      )
        return false;
      let r = el.getBoundingClientRect();
      return (
        r.width > 10 &&
        r.left >= 0 &&
        r.right <= innerWidth + 1 &&
        r.top > 0 &&
        r.bottom < innerHeight &&
        r.height > 6 &&
        el.checkVisibility?.({ opacityProperty: true }) !== false
      );
    });
    if (!choices.length) return;
    last = choices[Math.floor(Math.random() * choices.length)];
    let d = Math.random() > 0.5 ? 1 : -1;
    track = last.animate(
      [0, -2, 3, -1, 1, 0].map((x, i) => ({
        translate: d * x + 'px 0',
        textShadow:
          i === 0 || i === 5 ? 'none' : d * x * 1.65 + 'px 0 var(--c), ' + -d * x + 'px 0 var(--hot)',
        easing: 'steps(1,end)',
      })),
      { duration: 160 },
    );
  }
  queue();
  dispose = () => {
    clearTimeout(timer);
    track?.cancel();
    prev();
  };
}

function holo() {
  const handset = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.7 15.7 0 0 0 6.6 6.6l2.25-2.26a1.08 1.08 0 0 1 1.14-.24 12.5 12.5 0 0 0 4.03.67c.76 0 1.38.62 1.38 1.38v3.7A1.35 1.35 0 0 1 20.65 22C10.4 22 2 13.6 2 3.35 2 2.6 2.6 2 3.35 2h3.7c.76 0 1.38.62 1.38 1.38 0 1.4.23 2.76.67 4.03.13.39.04.84-.24 1.14z"/></svg>`;
  return `<div class="art7 scene9 convo9 call11" role="group" aria-label="${t('Leonard 模拟来电', 'Simulated call from Leonard')}">
<div class="terminal11">
<div class="display11">
<div class="video11"><div class="visual11"><img src="/visuals/signal.webp" draggable="false" alt="${t('Leonard 的面具形象', 'Leonard’s masked avatar')}"></div>
<div class="raster11"></div><div class="sweep11"></div>
<span class="live11"><i></i>${t('通话中', 'ON CALL')}</span>
<svg class="bars11" viewBox="0 0 25 16" fill="currentColor" aria-hidden="true"><path d="M0 16V12H4V16ZM7 16V9H11V16ZM14 16V5H18V16ZM21 16V1H25V16Z"/></svg>
<div class="id11"><strong>LEONARD</strong><span class="length11" aria-hidden="true">00:00</span></div>
<button class="end11" type="button" title="${t('挂断', 'Hang up')}" aria-label="${t('挂断模拟通话', 'End simulated call')}">${handset}</button>
</div>
</div>
<div class="caller11"><strong>LEONARD</strong><span><i></i>${t('正在呼叫你', 'Incoming call')}</span></div>
<button class="accept11" type="button" aria-label="${t('接听模拟来电', 'Answer simulated call')}"><span class="rail11"><span class="legend11">${t('滑动接听', 'Slide to answer')}</span><span class="chev11"><i></i><i></i><i></i></span></span><span class="charge11"></span><span class="thumb11">${handset}</span></button>
<div class="finished11"><strong>LEONARD</strong><span>${t('通话已结束', 'Call ended')}</span><button type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M3 4v7h7M4 10a8.4 8.4 0 1 1 1 7"/></svg>${t('重播来电', 'Replay call')}</button></div>
</div></div>`;
}
function callView(root) {
  const transmit = transmission(root),
    q = (s) => root.querySelector(s),
    terminal = q('.terminal11'),
    accept = q('.accept11'),
    end = q('.end11'),
    replay = q('.finished11 button'),
    clock = q('.length11');
  const set = (k, v) => terminal.style.setProperty('--' + k, v),
    lim = (x) => Math.max(0, Math.min(1, x)),
    smooth = (x) => lim(x) ** 2 * (3 - 2 * lim(x)),
    fmt = (s) => String(s).padStart(2, '0');
  let last = '',
    phase = '',
    hold = false;
  function draw(ms, still = false, manual = null) {
    let bar = manual ?? smooth((ms - 920) / 960),
      open = smooth((ms - 1950) / 525),
      fade = smooth((ms - 1850) / 205),
      image = smooth((ms - 1970) / 465),
      ui = smooth((ms - 2120) / 420);
    let warm = 1 - smooth((ms - 1770) / 230),
      out = ms < 0,
      state = out ? 'ended' : ms < 1950 ? 'incoming' : 'live';
    if (phase !== state) {
      let focused = root.contains(document.activeElement);
      phase = state;
      root.dataset.call = phase;
      accept.disabled = state !== 'incoming';
      end.disabled = state !== 'live';
      replay.disabled = !out;
      if (focused) (out ? replay : state === 'live' ? end : accept).focus({ preventScroll: true });
    }
    if (out) {
      hold = false;
      last = '';
      return;
    }
    transmit(ms, still);
    let sec = Math.max(0, Math.floor((ms - 2150) / 1000)),
      value = fmt(Math.floor(sec / 60)) + ':' + fmt(sec % 60);
    if (last !== value) {
      clock.textContent = value;
      last = value;
    }
    if (!hold || ms < 2600) {
      set('slide', bar);
      set('open', open);
      set('uncover', fade);
      set('fade', 1 - fade);
      set('intro', warm);
      set('label', Math.max(0, 1 - bar * 3.2));
      set('photo', image);
      set('info', ui);
      set('shrink', 1 + 0.08 * (1 - image));
      set('offset', (1 - ui) * 8 + 'px');
      set('fill', (1 - open) * fade);
      set('trim', 1 - open * 0.58);
      hold = ms >= 2600;
    }
    set('beat', still ? 1 : 0.74 + 0.26 * Math.cos(ms / 204));
    set('flow', still ? 0 : (ms % 930) / 930);
    set('float', still ? '0%' : Math.sin((ms - 2200) / 1020) * 0.93 + '%');
    set('scan', still ? '-100%' : -22 + (((ms + 1260) % 5150) / 5150) * 142 + '%');
  }
  return { accept, end, replay, draw };
}
function mountCall(root) {
  let { accept, end, replay, draw } = callView(root),
    ms = 0,
    raf = 0,
    last = 0,
    ready = false,
    drag = null,
    visible = true,
    fast = false,
    staticMode = false;
  const quiet = () => document.body.classList.contains('noFX');
  function loop(now) {
    cancelAnimationFrame(raf);
    if (!ready || !root.isConnected || !visible || document.hidden || ms < 0 || drag) return;
    if (quiet()) {
      ms = Math.max(2600, ms);
      draw(ms, true);
      return;
    }
    // The first animation frame can predate resume() within the same paint.
    // Negative call time is reserved for an explicit hang-up.
    if (last) ms += Math.max(0, Math.min(85, now - last)) * (fast && ms < 1860 ? 3 : 1);
    last = now;
    draw(ms);
    raf = requestAnimationFrame(loop);
  }
  function resume() {
    last = 0;
    loop(performance.now());
  }
  function immediate() {
    if (ms >= 0 && ms < 1860 && !drag) {
      fast = true;
      ms = Math.max(950, ms);
      resume();
    }
  }
  accept.onclick = immediate;
  accept.onpointerdown = (e) => {
    if (e.button !== 0 || ms >= 1850) return;
    cancelAnimationFrame(raf);
    accept.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, initial: ms, v: 0, moved: false };
  };
  accept.onpointermove = (e) => {
    if (!drag) return;
    let box = accept.getBoundingClientRect();
    if (Math.abs(e.clientX - drag.x) > 4) drag.moved = true;
    if (!drag.moved) return;
    drag.v = Math.max(0, Math.min(1, (e.clientX - box.left - box.height / 2) / (box.width - box.height)));
    draw(920, quiet(), drag.v);
  };
  function release(e) {
    if (!drag) return;
    let d = drag;
    drag = null;
    ms = d.moved ? 920 + 960 * (0.5 - Math.sin(Math.asin(1 - 2 * d.v) / 3)) : d.initial;
    if (e.type === 'pointerup' && (!d.moved || d.v > 0.78)) immediate();
    resume();
  }
  accept.onpointerup = accept.onpointercancel = accept.onlostpointercapture = release;
  let pending = 0,
    pointer = null;
  function hangup() {
    if (ms < 0) return;
    cancelAnimationFrame(raf);
    clearTimeout(pending);
    drag = null;
    fast = false;
    ms = -1;
    last = 0;
    draw(ms);
  }
  function restart() {
    if (ms >= 0 || !root.isConnected) return;
    clearTimeout(pending);
    cancelAnimationFrame(raf);
    last = 0;
    fast = false;
    drag = null;
    ready = true;
    visible = true;
    ms = quiet() ? 0 : 860;
    draw(ms, quiet());
    if (quiet()) {
      pending = setTimeout(() => {
        if (ms === 0 && root.isConnected && !drag) {
          ms = 2600;
          draw(ms, true);
          resume();
        }
      }, 1250);
    } else resume();
  }
  end.addEventListener('click', hangup);
  replay.addEventListener('pointerdown', (e) => {
    if (e.isPrimary && e.button === 0) pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  replay.addEventListener('pointercancel', () => (pointer = null));
  replay.addEventListener('pointerup', (e) => {
    const tap = pointer;
    pointer = null;
    if (tap && e.pointerId === tap.id && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10) restart();
  });
  replay.addEventListener('click', restart);

  const sync = () => {
    if (quiet()) drag = null;
    resume();
  };
  const watch = new MutationObserver(sync);
  watch.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const io = new IntersectionObserver((items) => {
    visible = items[0].isIntersecting;
    resume();
  });
  io.observe(root);
  document.addEventListener('visibilitychange', resume);
  draw(0);
  let img = root.querySelector('img');
  function begin() {
    ready = true;
    root.classList.add('ready9');
    resume();
  }
  if (img.complete) begin();
  else {
    img.onload = begin;
    img.onerror = begin;
  }
  let prev = dispose;
  dispose = () => {
    cancelAnimationFrame(raf);
    clearTimeout(pending);
    watch.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', resume);
    prev();
  };
}

function sceneReplay() {
  let root = find('.scene9');
  if (!root) return;
  if (root.matches('.call11')) return mountCall(root);
  let img = root.querySelector('img');
  let turnOn = () => {
    root.classList.add('ready9');
  };
  if (img.complete) turnOn();
  else {
    img.onload = turnOn;
    img.onerror = turnOn;
  }
  root.onclick = () => {
    if (document.body.classList.contains('noFX')) return;
    for (let anim of root.getAnimations({ subtree: true })) {
      if (
        ['ear9', 'mask9', 'spark9', 'transmit9', 'dim9', 'ping10', 'wake10', 'glow10', 'light10'].includes(
          anim.animationName,
        )
      ) {
        anim.currentTime = 0;
        anim.play();
      } else if (['sheet9', 'beam9', 'chip9', 'progress9'].includes(anim.animationName)) {
        anim.currentTime = 990;
        anim.play();
      }
    }
  };
}

function controls(kind, index, count) {
  return `<div class="pager8"><button class="prev8" type="button" aria-label="${t('上一件作品', 'Previous project')}">${arr}</button><div class="track8"><strong aria-live="polite">${N(index)}</strong><span>/ ${N(count - 1)}</span><i style="--num:${count};--pos:${index}"></i><small>${t('左右滑动', 'SWIPE')}</small></div><button class="next8" type="button" aria-label="${t('下一件作品', 'Next project')}">${arr}</button></div>`;
}
function updateTabs(node, i, total) {
  node.querySelector('strong').textContent = N(i);
  node.querySelector('i').style.setProperty('--pos', i);
}
function topWork() {
  let i = history.state?.featured || 0;
  return `<div class="deck8" data-pos="${i}">${projectSelector(i)}<div class="slides8">${feature(0) + feature(1)}</div></div>`;
}
function swipe(el, bar, move) {
  let first = null,
    drag = false,
    blocked = false,
    mouse = false,
    sign = 0;
  const reset = () => {
    el.style.removeProperty('--dx');
    el.classList.remove('swiping');
    first = null;
    drag = false;
  };
  el.addEventListener('pointerdown', (e) => {
    if (
      (innerWidth > 720 && !el.matches('.slides8')) ||
      !e.isPrimary ||
      e.button !== 0 ||
      e.target.closest('button,.links')
    )
      return;
    first = [e.clientX, e.clientY];
    drag = false;
    blocked = false;
    mouse = e.pointerType === 'mouse';
  });
  el.addEventListener('dragstart', (e) => {
    if (innerWidth <= 720 || el.matches('.slides8')) e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => {
    if (!first || !e.isPrimary) return;
    let dx = e.clientX - first[0],
      dy = e.clientY - first[1];
    if (!drag && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
      reset();
      return;
    }
    if (!drag && Math.abs(dx) > 9 && Math.abs(dx) > 1.25 * Math.abs(dy)) {
      drag = true;
      blocked = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add('swiping');
    }
    if (drag) {
      el.style.setProperty('--dx', Math.sign(dx) * Math.min(46, Math.abs(dx) * 0.33) + 'px');
    }
  });
  el.addEventListener('pointerup', (e) => {
    if (!first || !e.isPrimary) return;
    let dx = e.clientX - first[0],
      dy = e.clientY - first[1];
    let change = drag && Math.abs(dx) > Math.max(35, el.clientWidth * 0.115) && Math.abs(dx) > Math.abs(dy);
    reset();
    if (change) move(dx < 0 ? 1 : -1);
  });
  el.addEventListener('pointercancel', reset);
  el.addEventListener('pointerleave', () => {
    if (mouse && !drag) reset();
  });
  el.addEventListener(
    'click',
    (e) => {
      if (blocked && e.detail !== 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
        blocked = false;
      }
    },
    true,
  );
  bar.querySelector('.prev8').onclick = () => move(-1);
  bar.querySelector('.next8').onclick = () => move(1);
}
function unveil(el, d) {
  if (document.body.classList.contains('noFX')) return;
  el.animate(
    [
      { opacity: 0.5, transform: 'translateX(' + d * 38 + 'px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 205, easing: 'cubic-bezier(.2,.7,.25,1)' },
  );
}
function mountTouch() {
  document.body.classList.toggle('touchOnly', matchMedia('(hover:none)').matches || window.innerWidth <= 720);

  sceneReplay();
  let hood = find('.hero');
  if (hood) {
    let last = 0,
      burst = (e, many) => {
        if (document.body.classList.contains('noFX') || e.target.closest('a,button')) return;
        let r = hood.getBoundingClientRect(),
          y = e.clientY - r.top;
        if (y > r.height * 0.62) return;
        let host = document.createElement('div');
        host.className = 'touchDust';
        host.setAttribute('aria-hidden', 'true');
        host.style.left = e.clientX - r.left + 'px';
        host.style.top = y + 'px';
        let count = many ? 32 : 6;
        for (let i = 0; i < count; i++) {
          let a = (i / count) * 6.283 + Math.random() * 0.2,
            R = (many ? 66 : 22) + Math.random() * (many ? 95 : 38);
          let s = document.createElement('i');
          s.style.cssText =
            '--tx:' +
            Math.cos(a) * R +
            'px;--ty:' +
            Math.sin(a) * R +
            'px;--r:' +
            a +
            'rad;--d:' +
            (415 + Math.random() * 400) +
            'ms';
          host.append(s);
        }
        hood.append(host);
        setTimeout(() => host.remove(), 850);
      };
    hood.addEventListener('pointerdown', (e) => {
      last = 0;
      burst(e, true);
    });
    hood.addEventListener('pointermove', (e) => {
      if (e.buttons === 1 && performance.now() - last > 52) {
        burst(e, false);
        last = performance.now();
      }
    });
    hood.onpointercancel = hood.onpointerleave;
  }
}

function illustration(id, file, label = '') {
  if (file === 'book') return memory();
  if (file === 'call') return holo();
  return `<div aria-hidden="true" class="art7 ${id}"><div class="axis"></div><div class="layer">${rep(3, () => `<img src="/visuals/${file}.webp" draggable="false" alt="">`)}</div><i class="scan7"></i>${label ? `<span class="serial">${label}</span>` : ''}</div>`;
}
function mast(code, slug, zh, eng, summary = '', file = '') {
  return `<section class="mast ${file ? 'illustrated' : ''}"><div class="heading7"><div class="unit"><b class="fileTag">${code}</b> ${slug}</div><h1>${echo(t(zh, eng))}</h1>${summary ? `<p>${summary}</p>` : ''}</div>${file ? illustration('sectionArt', file) : ''}</section>`;
}
function glyphPanel(i) {
  return illustration('wireArt', 'w' + i, 'PROJECT　/　' + N(i));
}
function preview(i) {
  return `<a class="piece tone${i % 2}" href="${url('case', i)}">${glyphPanel(i)}<div class="pieceText"><h3>${title(i)} <span>↗</span></h3><p>${desc(i)}</p></div></a>`;
}
function collection(num) {
  return `<section id="others">${section('其他作品', 'More work', p === 'home' ? a('work', t('全部 ' + work.length + ' 件', 'All ' + work.length) + arr) : '')}<div class="shelf"><div class="plate7">${preview(2)}</div><div class="catalog">${rep(
    num,
    (j) => {
      let i = j + 2;
      return `<article class="entry tone${i % 2} ${j ? '' : 'chosen'}" data-i="${i}"><div class="entryLine"><button class="pick" aria-expanded="${j === 0}"><em>${N(i)}</em><span class="wt">${echo(title(i))}<small>${status(i)}</small></span></button>${a('case', arr + '<span class="sr">' + title(i) + '</span>', i, 'launch')}</div><div class="mobilePlate"></div><div class="links">${a('case', t('项目详情', 'Case study') + ' ↗', i)}${links(i)}</div></article>`;
    },
  )}</div></div></section>`;
}
function home() {
  return (
    hero() +
    `<div class="wrap"><section id="selected">${section('精选作品', 'Selected work', a('work', t('全部作品', 'All work') + ' (' + work.length + ') ' + arr))}${topWork()}</section>${collection(4)}</div>`
  );
}
function archive() {
  return (
    mast(
      '01',
      'WORK　//　' + work.length,
      '作品',
      'Work',
      t(
        '从数据与业务平台，到 AI 助手和智能体工具。',
        'From data platforms to AI assistants and agent tools.',
      ),
    ) +
    `<div class="jump"><a href="#selected">${t('精选作品', 'Selected')} <b>01 – 02</b> ↓</a><a href="#others">${t('其他作品', 'More work')} <b>03 – ${work.length}</b> ↓</a></div><section id="selected">${section('精选作品', 'Selected work')}${topWork()}</section>${collection(work.length - 2)}`
  );
}
function contact() {
  let { email, phone } = profile.contact;
  return `<div class="comms"><div>${mast('05', 'CONTACT　//　BEIJING', '联系我', 'Contact', t('想了解项目细节，或聊聊工作机会，欢迎联系。', 'Get in touch to discuss a project or a job opportunity.'))}<div class="connect">${[
    [t('邮箱', 'Email'), 'mailto:' + email, email],
    [t('手机', 'Phone'), 'tel:' + phone, phone],
    ['LinkedIn', profile.linkedin, t('查看主页', 'View profile')],
  ]
    .map(
      ([l, u, x], i) =>
        `<div class="channel"><small>${l}</small><div>${out(u, x)}${i < 2 ? `<button type="button" data-copy="${i}" title="${t('复制', 'Copy')}" aria-label="${t('复制', 'Copy ') + l}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 8H21V21H8Z M4 16H2V2H16V4"/></svg></button>` : ''}</div></div>`,
    )
    .join('')}</div><div class="notice" role="status"></div></div>${illustration('phone7', 'call')}</div>`;
}
function onward() {
  let [page, cn, us, i] =
    {
      home: ['work', '全部作品', 'All work', '01'],
      work: ['library', '阅读与思考', 'Reading notes', '02'],
      library: ['news', '资讯', 'News', '03'],
      about: ['contact', '联系我', 'Contact', '05'],
      read: ['library', '阅读与思考', 'Reading notes', '02'],
      news: ['about', '关于我', 'About me', '04'],
    }[p] || [];
  if (!page) return '';
  return `<div class="wrap">${a(page, `<small>${p === 'read' ? 'BACK' : 'NEXT'}　//　${i}</small><b>${echo(t(cn, us))}</b>${arr}`, 0, 'onward' + (p === 'read' ? ' return' : ''))}</div>`;
}
function bindPageControls() {
  const plate = find('.plate7');
  if (plate) {
    let active = +history.state?.picked || 2;
    if (!find('[data-i="' + active + '"]')) active = 2;
    let phone = matchMedia('(max-width:720px)');
    function choose(i, force = false) {
      if (active === i && !force) return;
      active = i;
      let target = find('[data-i="' + i + '"]');
      let was = find('.chosen');
      if (was) {
        was.classList.remove('chosen');
        was.querySelector('.pick').setAttribute('aria-expanded', 'false');
        was.querySelector('.mobilePlate').innerHTML = '';
      }
      target.classList.add('chosen');
      target.querySelector('.pick').setAttribute('aria-expanded', 'true');
      let dst = plate;
      dst.innerHTML = preview(i);
      dst.querySelector('.piece').classList.add('pulse');
      updateTabs(bar, active - 2, total);
    }
    let total = all('.entry').length;
    plate.insertAdjacentHTML('beforebegin', controls('list', active - 2, total));
    let bar = plate.previousElementSibling;
    swipe(plate, bar, (d) => {
      choose(2 + ((active - 2 + d + total) % total));
      unveil(plate.querySelector('.piece'), d);
    });
    choose(active, true);
    for (let item of all('.entry')) {
      let i = +item.dataset.i,
        btn = item.querySelector('.pick');
      item.onpointerenter = (e) => {
        if (e.pointerType === 'mouse' && !phone.matches) choose(i);
      };
      btn.onfocus = () => {
        if (!phone.matches) choose(i);
      };
      btn.onclick = () => {
        choose(i);
        if (!phone.matches) {
          item.querySelector('.launch').click();
          return;
        }
        if (phone.matches)
          bar.scrollIntoView({
            block: 'start',
            behavior: document.body.classList.contains('noFX') ? 'instant' : 'smooth',
          });
      };
    }
    const redraw = () => choose(active, true);
    phone.addEventListener('change', redraw);
    let prior = dispose;
    dispose = () => {
      prior();
      phone.removeEventListener('change', redraw);
    };
  }
  for (let btn of all('[data-copy]')) {
    btn.onclick = async () => {
      let val = btn.dataset.copy === '0' ? profile.contact.email : profile.contact.phone;
      let ok = false;
      try {
        await navigator.clipboard.writeText(val);
        ok = true;
      } catch {
        let temp = document.createElement('textarea');
        temp.value = val;
        document.body.append(temp);
        temp.select();
        ok = document.execCommand('copy');
        temp.remove();
        btn.focus({ preventScroll: true });
      }
      let note = find('.notice');
      if (!note) return;
      note.textContent = ok ? t('已复制', 'Copied') : val;
      setTimeout(() => (note.textContent = ''), 2000);
    };
  }
  let observer = new IntersectionObserver((items) => {
    for (let it of items) it.target.classList.toggle('moving', it.isIntersecting);
  });
  for (let el of all('.hero,.poster,.casehead,.art7:not(.wireArt),.mast:not(.illustrated),.shelf,.end')) {
    if (!el.matches('.shelf,.mast,.end,.hero,.call11')) {
      let field = document.createElement('span');
      field.setAttribute('aria-hidden', true);
      field.className = 'dust';
      field.innerHTML = rep(
        innerWidth < 720 ? 14 : 33,
        (k) =>
          `<i style="left:${(13 + k * 33.13) % 99}%;top:${(17 + k * 41.03) % 98}%;animation-duration:${3.5 + (k % 7) * 0.61}s;animation-delay:-${k * 0.617}s"></i>`,
      );
      el.append(field);
    }
    observer.observe(el);
  }
  let prev = dispose;
  dispose = () => {
    observer.disconnect();
    prev();
  };
}

function mountReveals() {
  let b = document.body;
  b.classList.add('tone' + (['contact', 'about', 'work'].includes(p) ? 1 : n % 2));
  if (p === 'case' && n < 2) b.classList.add('lead');
  const heading = document.querySelector('main h1')?.textContent?.trim();
  document.title =
    (p === 'home' ? t('AI 产品经理', 'AI Product Manager') : heading || routeName(p, n)) +
    ' / ' +
    'LEONARD · ' +
    t('王伟权', 'Weiquan Wang');
  progressObserver?.disconnect();
  progressObserver = new IntersectionObserver(
    (es) => {
      for (let e of es)
        if (e.isIntersecting) {
          e.target.classList.add('pulse');
          progressObserver.unobserve(e.target);
        }
    },
    { threshold: 0.22 },
  );
  for (let el of all(
    '.feat,.prose section,.sect,.casehead,.row,.next,.evidence,.mast,.entry,.group h2,.onward,.reader,.channel,.art7,.head',
  )) {
    if (!el.matches('.row,.evidence,.next,.entry,.channel')) progressObserver.observe(el);
    let lastHit = -1000;
    function hit() {
      if (performance.now() - lastHit < 650 || b.classList.contains('noFX')) return;
      lastHit = performance.now();
      el.classList.remove('pulse', 'hit');
      void el.offsetWidth;
      el.classList.add('hit');
      setTimeout(() => el.classList.remove('hit'), 510);
    }
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && innerWidth > 720) hit();
    });
    el.addEventListener('focusin', hit);
    el.addEventListener('click', (e) => {
      if (!e.target.closest('a,button') && innerWidth <= 720) hit();
    });
  }
}
function here() {
  return {
    p,
    n,
    featured: Number(find('.deck8')?.dataset.pos || 0),
    picked: Number(find('.chosen')?.dataset.i || 2),
    sy: scrollY,
    origin: history.state?.origin || null,
    opened: all('details').map((x) => [x.open, x.hidden]),
    focus: all('main a').indexOf(document.activeElement),
  };
}
function remember() {
  history.replaceState(here(), '', location.href);
}
function restore(s) {
  all('details').forEach((el, i) => {
    if (s.opened?.[i]) [el.open, el.hidden] = s.opened[i];
  });
  all('[data-count]').forEach((btn) => {
    if (!btn.previousElementSibling.hidden)
      btn.textContent = t('收起更早', 'Collapse') + ' (' + btn.dataset.count + ') −';
  });
  scrollTo({ top: s.sy || 0, behavior: 'instant' });
  let focus = all('main a')[s.focus] || find('main');
  focus?.focus({ preventScroll: true });
}
const routeName = (pg, id) =>
  ({
    home: 'LEONARD',
    case: english[id] || work[id]?.title,
    library: 'READING',
    read: 'NOTES',
    about: 'ABOUT',
    contact: 'CONTACT',
    work: 'WORK',
    news: 'NEWS',
    finance: 'ASA FINANCE',
  })[pg];
function shutter(pg, id, reverse) {
  let e = document.createElement('div'),
    tag = reverse && p === 'case' ? english[n] : routeName(pg, id),
    index = reverse && p === 'case' ? n : id;
  e.id = 'curtain';
  e.setAttribute('aria-hidden', 'true');
  e.className =
    (soft ? 'soft ' : day ? 'day ' : '') +
    (reverse ? 'reverse ' : '') +
    (index % 2 || ['contact', 'about', 'work'].includes(pg) ? 'yellow' : '');
  e.innerHTML =
    rep(
      9,
      (i) =>
        `<div class="blade" style="--delay:${[12, 30, 6, 20, 0, 12, 28, 8, 22][i]}ms;--sign:${i % 2 ? -1 : 1}"></div>`,
    ) +
    `<div class="stamp" style="--size:${Math.min(12, 132 / tag.length)}vw"><small>LEONARD　//　${pg === 'case' || (reverse && p === 'case') ? 'PROJECT ' + N(index) : 'PORTFOLIO'}</small><strong>${echo(tag)}</strong><i></i></div>`;
  document.documentElement.append(e);
  let label = e.querySelector('strong');
  label.style.setProperty(
    '--safe',
    Math.min(
      innerWidth * 0.14,
      (parseFloat(getComputedStyle(label).fontSize) * innerWidth * 0.94) /
        Math.max(1, label.scrollWidth * 0.88),
    ) + 'px',
  );
  return e;
}
async function travel(dest, { back = false, pop = false } = {}) {
  const id = ++routeSerial;
  find('#curtain')?.remove();
  routeBusy = true;
  let { p: pg, n: idx } = dest,
    fx = !document.body.classList.contains('noFX');
  let panel = fx ? shutter(pg, idx, back) : null;
  try {
    if (panel) await wait(160);
    if (id !== routeSerial) return;
    if (!pop) history.pushState(dest, '', url(pg, idx));
    p = pg;
    n = idx;

    render();
    restore(dest);
    if (panel) {
      await wait(204);
      panel.classList.add('leave');
      await wait(190);
    }
  } finally {
    panel?.remove();
    if (id === routeSerial) routeBusy = false;
  }
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (
    !link ||
    e.defaultPrevented ||
    e.metaKey ||
    e.altKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.button ||
    link.target ||
    link.download
  )
    return;
  let href = link.getAttribute('href') || '';
  if (href.startsWith('#')) {
    let target = document.getElementById(href.slice(1));
    if (target) {
      e.preventDefault();
      if (target.id === 'main') target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: document.body.classList.contains('noFX') ? 'instant' : 'smooth' });
    }
    return;
  }
  let hit = href.startsWith('/') && routeFor(new URL(link.href));
  if (!hit) return;
  let { p: pg, n: idx } = hit;
  if (!routeName(pg, idx)) return;
  e.preventDefault();
  if (routeBusy) return;
  if (pg === p && idx === n) {
    window.scrollTo(0, 0);
    return;
  }
  let prev = here();
  remember();
  if (link.matches('.return') && prev.origin) {
    travel(prev.origin, { back: true });
    return;
  }
  if (pg === 'case' && p === 'case' && prev.origin) {
    travel({ p: pg, n: idx, origin: prev.origin });
    return;
  }
  travel(
    {
      p: pg,
      n: idx,
      origin:
        (pg === 'read' && p === 'library') || (pg === 'case' && ['home', 'work'].includes(p)) ? prev : null,
    },
    { back: link.closest('.back') != null },
  );
});
window.addEventListener('popstate', (e) => {
  let dest = e.state?.p ? e.state : routeFor(new URL(location.href));
  if (!dest) return;
  if (routeName(dest.p, dest.n))
    travel(dest, { pop: true, back: p === 'case' || p === 'read' || dest.p === 'home' });
});

start();
function approach() {
  return `<section id="approach">${section('工作方式', 'Approach')}<div class="ways"><p>${t(profile.background.approach, 'I start with specific situations and test whether a design solves the problem through prototypes, working products and real feedback.')}</p><div>${[0, 1, 4].map((i, j) => `<a href="${url('case', i)}"><div><small>${title(i)}</small><h3>${t(['执行环节通过 Human-in-the-loop 保留优化师的确认授权。', '支持引用已有任务结果，让不同能力之间的任务能够衔接。', '将客户信用额度与实际消耗关联，配合预警、超限停投及对账结算，在持续投放过程中控制垫资风险。'][j], ['Keep campaign managers in control of execution through explicit approval.', 'Let people reuse results from one tool as input for the next.', 'Connect credit limits to ad spend, warnings, automatic stops and settlement.'][j])}</h3></div>${arr}</a>`).join('')}</div></div></section>`;
}

// Honor a new tap even when the browser suppresses the synthetic click after a horizontal flick.
{
  let press, ignore;
  document.addEventListener(
    'pointerdown',
    (e) => {
      press = null;
      ignore = null;
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      let el = e.target.closest('.pager8 button,.poster,.shelf .piece,.pick,.launch');
      if (el) press = { el, x: e.clientX, y: e.clientY, id: e.pointerId, at: performance.now() };
    },
    true,
  );
  document.addEventListener('pointercancel', () => (press = null), true);
  document.addEventListener(
    'pointermove',
    (e) => {
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) press = null;
    },
    true,
  );
  document.addEventListener(
    'pointerup',
    (e) => {
      let r = press;
      press = null;
      if (
        !r ||
        r.id !== e.pointerId ||
        performance.now() - r.at > 540 ||
        !r.el.contains(e.target) ||
        Math.hypot(e.clientX - r.x, e.clientY - r.y) > 9
      )
        return;
      ignore = r.el;
      r.el.click();
    },
    true,
  );
  document.addEventListener(
    'click',
    (e) => {
      if (ignore && e.detail > 0 && ignore.contains(e.target)) {
        ignore = null;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
}
