import { describeProject, orderedProjects } from '../data/portfolio';
import { profile } from '../data/profile';
import { projectPath, siteUrl } from '../data/seo';

export function GET() {
  const projects = orderedProjects.map(project => {
    const { title, summary } = describeProject(project);
    return `- [${title}](${siteUrl(projectPath(project.slug))}): ${summary}`;
  });
  return new Response(`# ${profile.name} (Weiquan Wang) · ${profile.role}

> ${profile.tagline}

## 个人网站

- [关于我](${siteUrl('/about/')}): ${profile.background.research}
- [作品](${siteUrl('/work/')})
- [阅读与思考](${siteUrl('/library/')})

## 作品详情

${projects.join('\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
