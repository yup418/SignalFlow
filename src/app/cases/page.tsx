import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CaseCard } from '@/components/cases/case-card';
import { CaseFilterBar } from '@/components/cases/case-filter-bar';
import { getCases } from '@/lib/data/projects';
import { SITE_NAME } from '@/lib/utils/constants';

export const metadata: Metadata = {
  title: `案例库 — ${SITE_NAME}`,
  description: '浏览 AI 赚钱项目案例库，发现热门副业和创业机会',
  openGraph: {
    title: `案例库 — ${SITE_NAME}`,
    description: '浏览 AI 赚钱项目案例库，发现热门副业和创业机会',
  },
};

interface PageProps {
  searchParams: Promise<{ category?: string; search?: string; page?: string }>;
}

export default async function CasesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const category = params.category || '';
  const search = params.search || '';
  const page = parseInt(params.page || '1', 10);

  const { items, total } = await getCases({
    category,
    search,
    page,
    limit: 12,
  });

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-zinc-100 bg-gradient-to-b from-white via-indigo-50/20 to-white pb-12 pt-12 dark:border-zinc-800 dark:from-zinc-950 dark:via-indigo-950/10 dark:to-zinc-950 sm:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              赚钱项目案例库
            </h1>
            <p className="mt-3 text-base text-zinc-500 dark:text-zinc-400">
              精选 {total} 个经过验证的赚钱项目，每个都有完整的分析和执行方案
            </p>
          </div>
        </div>
      </section>

      {/* Filters + Grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<FilterSkeleton />}>
          <CaseFilterBarWrapper category={category} search={search} />
        </Suspense>

        {/* Results count */}
        <p className="mt-6 text-sm text-zinc-400 dark:text-zinc-500">
          共 {total} 个案例
          {search && <span>，搜索：&ldquo;{search}&rdquo;</span>}
        </p>

        {/* Grid */}
        {items.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((project) => (
              <CaseCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="mt-12 text-center">
            <p className="text-sm text-zinc-400 dark:text-zinc-500">
              没有找到匹配的案例，试试其他关键词
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

async function CaseFilterBarWrapper({
  category,
  search,
}: {
  category: string;
  search: string;
}) {
  return <CaseFilterBar currentCategory={category} searchQuery={search} />;
}

function FilterSkeleton() {
  return (
    <div className="h-20 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
  );
}
