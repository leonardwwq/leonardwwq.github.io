import { describeProject, orderedProjects } from '../data/portfolio';
import { profile } from '../data/profile';
import { projectPath, searchInfo, siteUrl } from '../data/seo';

export function GET() {
  const agents: string[] = [];
  const other: string[] = [];
  for (const project of orderedProjects) {
    const { title, summary } = describeProject(project);
    const path = projectPath(project.slug);
    const info = searchInfo[path];
    const group = info?.topics.includes('agent') ? agents : other;
    group.push(`- [${title}](${siteUrl(path)}) — ${info?.zh ?? summary}`);
  }
  return new Response(`# ${profile.name} (Weiquan Wang) · ${profile.role}

> ${searchInfo['/']?.zh ?? profile.tagline}

- [个人主页](${siteUrl('/')})
- [作品集](${siteUrl('/work/')})

## AI Agent

${agents.join('\n')}

## 人机协同决策

- [研究兴趣](${siteUrl('/about/')}) — ${profile.background.research}
- [阅读与思考](${siteUrl('/library/')}) — ${searchInfo['/library/']?.zh}

## 其他作品

${other.join('\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
