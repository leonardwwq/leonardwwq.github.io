import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Run after `astro build`. This checks generated HTML, not just source templates.
// Browser interaction, visual quality, and remote services still require separate checks.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const projectSource = await readFile(join(root, 'src/data/workProjects.ts'), 'utf8');
const rawSlugs = [...projectSource.matchAll(/["']?slug["']?\s*:\s*["']([^"']+)["']/g)].map(match => match[1]);
const aliases = { 'asa-delivery-agent': 'ai-copilot-assistant' };
const slugs = rawSlugs.filter(slug => !Object.hasOwn(aliases, slug));
check(slugs.length === 16, '确认后的作品数量应为16件，ASA投放Agent不应独立计数。');
check(rawSlugs.length === new Set(rawSlugs).size, '原项目数据包含重复 slug。');

const financeRoute = '/work/prd-builder/asa-finance';
const routes = ['/', '/work', '/library', '/about', '/contact', '/news', financeRoute, ...slugs.map(slug => `/work/${slug}`)];
const pages = new Map();
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
check(urls.length === routes.length, '站点地图应只包含正式页面。');
const guide = await readFile(join(dist, 'llms.txt'), 'utf8');
const searchTopics = new Map([
  ['/', ['AI 产品经理', 'AI Agent', '人机协同决策']],
  ['/about', ['AI 产品经理', '人机协同决策']],
  ['/work', ['AI 产品经理', 'AI Agent']],
  ['/work/ai-copilot-assistant', ['AI Agent', '授权范围']],
  ['/work/agent-lab', ['AI Agent', '模拟']],
  ['/library', ['人机协同决策']],
]);
check(guide.includes('## AI Agent') && guide.includes('## 人机协同决策') && guide.includes('AI 产品经理'), '检索指南缺少核心主题。');
check((await readFile(join(dist, 'robots.txt'), 'utf8')).includes('Sitemap: https://weipm.com/sitemap.xml'), '缺少站点地图入口。');
const publicFiles = await readdir(join(dist, 'profile'));
check(publicFiles.every(file => ['agent_demo_keyword.py', 'ai-copilot-architecture.html'].includes(file)), '发现未确认的公开个人资料。');
for (const route of routes) {
  try {
    const html = await readFile(join(dist, route.slice(1), 'index.html'), 'utf8');
    pages.set(route, html);
    const canonical = 'https://weipm.com' + (route === '/' ? '/' : route + '/');
    check(urls.includes(canonical), `${route}: 站点地图遗漏页面。`);
    check(html.includes(`rel="canonical" href="${canonical}"`) && html.includes(`property="og:url" content="${canonical}"`), `${route}: 分享地址有误。`);
    const image = html.match(/property="og:image" content="https:\/\/weipm\.com\/([^"]+)"/)?.[1];
    check(image && (await stat(join(dist, image))).isFile(), `${route}: 分享图片缺失。`);
    const schema = html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)?.[1];
    const graph = JSON.parse(schema ?? '{}')['@graph'] ?? [];
    const page = graph.find(node => node.url === canonical && node['@id'] === canonical + '#page');
    const person = graph.find(node => node['@type'] === 'Person');
    check(page && person?.name === '王伟权', `${route}: 结构化数据缺失。`);
    if (searchTopics.has(route)) {
      const summary = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
      check(searchTopics.get(route).every(term => summary?.includes(term)), `${route}: 搜索摘要与页面主题不符。`);
      check(summary === page?.description && html.includes(`property="og:description" content="${summary}"`), `${route}: 分享与检索摘要不一致。`);
      check(page?.about?.every(topic => topic.name === 'AI Agent' || topic.name === '人机协同决策'), `${route}: 页面主题有误。`);
    }
    if (route === '/' || route === '/work') {
      for (const slug of ['ai-copilot-assistant', 'agent-lab']) {
        const id = `https://weipm.com/work/${slug}/#case`;
        check(page?.mentions?.some(item => item['@id'] === id && item.author?.['@id'] === person?.['@id']), `${route}: 缺少精选作品与作者的关联。`);
      }
    }
    if (route === '/about') check(page?.['@type'] === 'ProfilePage' && page.mainEntity?.['@id'] === person?.['@id'], '关于页缺少本人信息。');
    check(html.includes('想聊聊某个项目？'), `${route}: 缺少新版共享外壳。`);
    check(!/<a\b[^>]*href=["'][^"']*\/profile\//i.test(html), `${route}: 残留简历目录入口。`);
    check(!/查看简历|下载简历|打开简历|简历（PDF）/.test(html), `${route}: 残留简历文案。`);
    check(!/class=["'][^"']*\b(?:robot-assistant|engagement-float)\b/.test(html), `${route}: 残留悬浮机器人。`);
    check(html.includes('跳到正文'), `${route}: 缺少跳到正文入口。`);
    check(!/class=["'][^"']*\b(?:project-visual|visual-window|mock-assistant|mock-nav|lab-output)\b/.test(html), `${route}: 残留根据描述绘制的替代产品界面。`);
    if (route.startsWith('/work/') && route !== financeRoute) {
      check(page?.mainEntity?.['@type'] === 'CreativeWork' && guide.split(canonical).length === 2, `${route}: 作品索引缺失或重复。`);
      const headings = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)]
        .map(match => match[1].replace(/<[^>]*>/g, '').trim());
      check(JSON.stringify(headings) === JSON.stringify(['核心问题', '产品方案']), `${route}: 项目正文必须仅包含“核心问题”和“产品方案”两部分。`);
    }
  } catch (error) {
    errors.push(`${route}: 无法读取构建页面（${error.code ?? error.message}）。请先成功运行构建。`);
  }
}

let redirectsChecked = 0;
for (const [alias, canonical] of Object.entries(aliases)) {
  try {
    const html = await readFile(join(dist, 'work', alias, 'index.html'), 'utf8');
    check(/http-equiv=["']refresh["']/i.test(html) && html.includes(`/work/${canonical}`), `${alias}: 历史地址没有跳转到统一项目。`);
    redirectsChecked += 1;
  } catch {
    errors.push(`${alias}: 历史跳转页不存在。`);
  }
}

const home = pages.get('/') ?? '';
check([...home.matchAll(/class=["'][^"']*\bfeatured-work\b[^"']*["']/g)].length === 2, '首页不是恰好两件重点作品。');
check(!/用数据理解业务|数据与评估证据|商业代表作/.test(home), '首页残留旧方案的口号或分组。');
check(home.includes('class="home-page"'), '首页缺少独立样式范围。');
const slogan = '我始终关注人类决策，从数据驱动决策到人机协同决策。';
check(home.split('<body')[1]?.split(slogan).length === 2, '首页正文应只展示一次主线。');
check(home.includes('ASA 全流程投放 Agent') && home.includes('产品负责人') && !home.includes('AI Copilot'), '首页缺少 Agent 名称、职责或残留历史名称。');
check(home.includes('浏览器本地模拟，未接入真实模型或工具。'), '首页应明确 Agent Lab 的模拟范围。');
check((home.match(/class="project-entry-context"/g) ?? []).length === 1, '首页职责仅应展示已有确认信息，不能为无职责数据的项目补造。');
for (const path of [
  '/prototypes/ai-copilot/architecture.html',
  '/prototypes/ASA智能投放平台/index.html#p=导航栏',
  'https://weipm.com/agent-workbench-demo/#/app',
  'https://weipm.com/agent-workbench-demo/#/admin',
  'https://github.com/leonardwwq/agent-workbench-demo',
]) {
  check(home.includes(path), `首页缺少真实作品入口：${path}`);
}

const index = pages.get('/work') ?? '';
for (const [route, graphic] of [['/work', 'archive'], ['/news', 'broadcast']]) {
  const intro = pages.get(route)?.match(/<section class="page-intro illustrated-intro"[^>]*>(.*?)<\/section>/s)?.[1];
  const src = intro?.match(/<img src="([^"]+)"/)?.[1];
  check(src?.includes(graphic) && (await stat(join(dist, src))).isFile(), `${route}: 缺少首屏插画。`);
}
check(!index.includes('project-entry-context') && !index.includes('project-entry-note'), '首页的补充信息不应改变作品索引的紧凑呈现。');
for (const slug of slugs) {
  check(index.includes(`href="/work/${slug}"`) || index.includes(`href="/work/${slug}/"`), `作品索引遗漏 ${slug}。`);
}
check(!/href=["']\/work\/asa-delivery-agent\/?["']/.test(index), '作品列表仍把ASA投放Agent当成独立项目。');
const positions = ['bobo-weibo', 'codex-subscription-lite', 'topsocial-shubo'].map(slug => index.indexOf(`href="/work/${slug}`));
check(positions.every(position => position >= 0) && positions[0] < positions[1] && positions[1] < positions[2], 'Codex Subscription必须排在波波之后、数播之前。');
const copilot = pages.get('/work/ai-copilot-assistant') ?? '';
for (const phrase of ['分析关键词数据', '搭建广告系列和广告组', '定时检查各账户', '查询和分析工具', '调优权限', '记录每次改动和后续表现', '原型中的模拟案例']) {
  check(copilot.includes(phrase), `投放 Agent缺少已确认重点：${phrase}`);
}
const copilotPrototype = '/prototypes/ASA智能投放平台/index.html#p=导航栏';
check(copilot.includes(copilotPrototype), '投放 Agent没有指向ASA同一套原型中的助手入口。');
check(!copilot.includes('/prototypes/ASA投放Agent/index.html'), '投放 Agent仍将早期独立探索稿作为当前原型。');
check(copilot.includes('召唤小伙') && copilot.includes('项目旧名 AI Copilot'), '投放 Agent缺少入口说明或原型范围说明。');
try {
  const navigation = await readFile(join(dist, 'prototypes/ASA智能投放平台/导航栏.html'), 'utf8');
  check(navigation.includes('召唤小伙') && navigation.includes('data-label="对话框"'), 'ASA导航栏没有对应的助手入口及对话面板。');
} catch {
  errors.push('投放 Agent链接指向的ASA导航栏页面不存在。');
}
const asa = pages.get('/work/asa-smart-delivery') ?? '';
const builder = pages.get('/work/prd-builder') ?? '';
const finance = pages.get(financeRoute) ?? '';
check(asa.includes(copilotPrototype), 'ASA项目缺少同平台内的投放 Agent入口。');
for (const [name, html] of [['ASA', asa], ['PRD Builder', builder]]) {
  check(html.includes(`${financeRoute}/`), `${name}缺少财务PRD实际产出入口。`);
}
check(builder.includes('实际业务产出') && !builder.includes('站内示例使用虚构需求，仅用于展示交付形式。'), 'PRD Builder未区分真实业务产出与虚构示例。');
check(finance.includes('实际业务需求') && finance.includes('PRD Builder') && finance.includes('尚未交付') && finance.includes('G-05-016'), '财务材料未明确真实业务与Skill产出的关系。');
const reviewLinks = [...finance.matchAll(/href="([^"]+\/review\.html)"/g)].map(match => match[1]);
check(new Set(reviewLinks).size === 13, '财务产出导览应覆盖13个模块的评审版。');
const library = pages.get('/library') ?? '';
for (const title of ['两次「未采纳」', '默认值改了，昨天保存的选择呢？', '数据导出按条收费，热搜查询为什么做会员？']) {
  check(library.includes(title), '阅读页缺少 ' + title);
}
check(copilot.includes('/library/?entry=lit-human-ai-collaborative-decision'), 'Agent 案例未链接对应的阅读笔记。');
check(asa.includes('3,000 万美元') && !copilot.includes('3,000 万美元'), '年均管理预算应归属于 ASA 平台。');
check(/class=["'][^"']*\bcase-editorial\b/.test(copilot), '投放 Agent未启用案例阅读样板。');
check((copilot.match(/class=["']case-principle-index["']/g) ?? []).length === 3, '投放 Agent 需展示搭建与监测、分析、调优三项方案。');
check(copilot.includes('在授权范围内调优') && copilot.includes('只勾选两项调价'), '投放 Agent授权说明被改写或遗漏。');
for (const id of ['problem', 'results']) {
  check(copilot.includes(`href="#${id}"`) && copilot.includes(`id="${id}"`), `投放 Agent章节锚点缺失：${id}`);
}
for (const slug of slugs.filter(slug => slug !== 'ai-copilot-assistant')) {
  check(!/class=["'][^"']*\bcase-editorial\b/.test(pages.get(`/work/${slug}`) ?? ''), `${slug}: 不应提前启用样板排版。`);
}
const lab = pages.get('/work/agent-lab') ?? '';
for (const path of ['https://weipm.com/agent-workbench-demo/#/app', 'https://weipm.com/agent-workbench-demo/#/admin']) {
  check(lab.includes(path), `Agent Lab 演示地址缺失或 hash 被改写：${path}`);
}
check(lab.includes('DSH 插件的配置方式'), 'Agent Lab缺少已确认的DSH设计哲学说明。');
check(lab.includes('GitHub') && lab.includes('未接入真实模型或工具'), 'Agent Lab 没有区分源码与本地模拟。');
const contact = pages.get('/contact') ?? '';
check(contact.includes('href="mailto:') && contact.includes('href="tel:'), '联系页缺少邮箱或电话入口。');
const about = pages.get('/about') ?? '';
const intro = about.split('aria-label="个人介绍"')[1]?.split('</section>')[0] ?? '';
check(intro.replace(/<[^>]*>/g, '').includes('芸芸众生中的一颗尘，钢铁丛林中的一枚钉，仍可拥有爱与被爱。'), '关于页缺少本人原句。');
check(intro.includes('研究兴趣') && intro.includes('关注人机协同决策，人与机器未来的决策边界是怎么样的？') && !intro.includes('<a '), '研究兴趣仅展示原句，不应带链接。');
check(about.includes('应用心理学 · 硕士') && !/非全日制|硕士在读|曾在伙伴云/.test(about), '关于页残留旧介绍或旧学历文案。');
check(!/职业高光|能力呈现/.test(about), '关于页残留旧能力展示模块。');
for (const hook of ['data-library-entry-toggle', 'data-library-more']) {
  check((pages.get('/library') ?? '').includes(hook), `思考页缺少交互 hook：${hook}`);
}
for (const hook of ['data-news-root', 'data-news-filters', 'data-news-list']) {
  check((pages.get('/news') ?? '').includes(hook), `资讯页缺少交互 hook：${hook}`);
}

// Check internal anchor destinations, including preserved local prototypes.
const localDestinations = new Map();
for (const [route, html] of pages) {
  for (const match of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/g)) {
    const href = match[1].replaceAll('&amp;', '&');
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    try {
      const url = new URL(href, 'https://portfolio.invalid');
      const pathname = decodeURIComponent(url.pathname);
      const destination = resolve(dist, `.${pathname}`);
      const outside = relative(dist, destination).startsWith('..');
      check(!outside, `${route}: 站内链接越出构建目录：${href}`);
      if (outside) continue;
      if (!localDestinations.has(destination)) localDestinations.set(destination, { route, href });
    } catch {
      errors.push(`${route}: 站内链接格式无效：${href}`);
    }
  }
}
for (const [destination, { route, href }] of localDestinations) {
  try {
    const entry = await stat(destination);
    const page = entry.isDirectory() ? await stat(join(destination, 'index.html')) : entry;
    check(page.isFile(), `${route}: 站内入口不是文件：${href}`);
  } catch {
    errors.push(`${route}: 站内入口没有对应产物：${href}`);
  }
}

if (errors.length) {
  console.error(`作品集产物检查未通过（${errors.length} 项）：\n${errors.map(message => `- ${message}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`作品集产物检查通过：${pages.size} 个内容页面、${redirectsChecked} 个历史跳转、${slugs.length} 件作品、${localDestinations.size} 个站内入口。`);
  console.log('此结果不代表浏览器交互、视觉效果或远端服务已验收。');
}
