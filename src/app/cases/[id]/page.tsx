import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getProjectById, getRelatedCases } from '@/lib/data/projects';
import { MarkdownContent } from '@/components/analysis/markdown-content';
import { CaseDetailClient } from '@/components/cases/case-detail-client';
import { CaseCard } from '@/components/cases/case-card';
import { SITE_NAME } from '@/lib/utils/constants';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return { title: `案例未找到 — ${SITE_NAME}` };
  }

  const title = `${project.name} — 案例详情 — ${SITE_NAME}`;
  const description = project.description || `${project.name} 的赚钱项目案例分析`;

  return {
    title,
    description,
    openGraph: {
      title: `${project.name} — ${SITE_NAME}`,
      description,
      type: 'article',
      publishedTime: project.created_at,
      tags: project.tags,
    },
  };
}

export default async function CaseDetailPage({ params }: PageProps) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  const related = await getRelatedCases(id);

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-zinc-400 dark:text-zinc-500">
        <Link href="/cases" className="hover:text-zinc-600 dark:hover:text-zinc-300">
          案例库
        </Link>
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
        </svg>
        <span className="text-zinc-600 dark:text-zinc-300">{project.name}</span>
      </nav>

      {/* Header */}
      <header className="border-b border-zinc-100 pb-8 dark:border-zinc-800">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              {project.category && (
                <Link
                  href={`/cases?category=${encodeURIComponent(project.category)}`}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  {project.category}
                </Link>
              )}
              {project.score_overall && (
                <span className="rounded-full bg-gradient-to-r from-indigo-50 to-purple-50 px-3 py-1 text-xs font-semibold text-indigo-600 dark:from-indigo-950 dark:to-purple-950 dark:text-indigo-400">
                  评分 {project.score_overall}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {project.name}
            </h1>
            {project.description && (
              <p className="mt-2 text-base text-zinc-500 dark:text-zinc-400">
                {project.description}
              </p>
            )}
          </div>
        </div>

        {/* Tags + Stats */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {project.tags.map((tag) => (
            <span key={tag} className="rounded-md bg-zinc-50 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              #{tag}
            </span>
          ))}
        </div>

        {/* Actions + Stats */}
        <CaseDetailClient projectId={project.id} likesCount={project.likes_count} viewCount={project.view_count} />
      </header>

      {/* Content */}
      {project.content_markdown ? (
        <div className="py-10">
          <MarkdownContent content={project.content_markdown} />
        </div>
      ) : project.analysis_result ? (
        <div className="py-10">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            该项目暂无详细案例文章，请查看{' '}
            <Link
              href={`/analysis/${project.id}`}
              className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              AI 分析报告 &rarr;
            </Link>
          </p>
        </div>
      ) : (
        <div className="py-10 text-center">
          <p className="text-sm text-zinc-400 dark:text-zinc-500">
            案例内容正在更新中...
          </p>
        </div>
      )}

      {/* Related Cases */}
      {related.length > 0 && (
        <section className="mt-12 border-t border-zinc-100 pt-10 dark:border-zinc-800">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">相关案例</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <CaseCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
