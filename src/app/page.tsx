import Link from 'next/link';
import { SearchBar } from '@/components/home/search-bar';
import { OpportunityFeed } from '@/components/home/opportunity-feed';
import { ProjectCard } from '@/components/home/project-card';
import { SectionHeader } from '@/components/home/section-header';
import { Separator } from '@/components/ui/separator';
import {
  getFeaturedProjects,
  getHotProjects,
  getLatestProjects,
} from '@/lib/data/projects';

export default async function HomePage() {
  const [featured, hot, latest] = await Promise.all([
    getFeaturedProjects(),
    getHotProjects(),
    getLatestProjects(),
  ]);

  return (
    <div className="relative">
      {/* ================================================================ */}
      {/* Hero Section */}
      {/* ================================================================ */}
      <section className="relative overflow-hidden border-b border-zinc-100 bg-gradient-to-b from-white via-indigo-50/30 to-white pb-16 pt-16 dark:border-zinc-800 dark:from-zinc-950 dark:via-indigo-950/10 dark:to-zinc-950 sm:pb-20 sm:pt-20 lg:pb-24 lg:pt-24">
        {/* Background grid */}
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-[0.3] dark:opacity-[0.15]" />

        {/* Top gradient glow */}
        <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-200/40 to-purple-200/40 blur-3xl dark:from-indigo-800/20 dark:to-purple-800/20" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            {/* Super title */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
              AI 驱动的项目分析引擎
            </div>

            {/* Main heading */}
            <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl lg:text-6xl">
              发现赚钱机会
              <br />
              <span className="text-gradient">更快一步</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-5 text-base leading-relaxed text-zinc-500 dark:text-zinc-400 sm:text-lg">
              输入一个项目名称，AI 即刻分析市场需求、竞争格局、商业模式，
              <br className="hidden sm:block" />
              并生成完整的赚钱路线图。先查缓存，0 成本返回。
            </p>

            {/* Search */}
            <div className="mt-8 flex justify-center">
              <SearchBar />
            </div>

            {/* Trust badges */}
            <div className="mt-8 flex items-center justify-center gap-6 text-xs text-zinc-400 dark:text-zinc-500">
              <span className="flex items-center gap-1.5">
                <svg className="h-3.5 w-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                无需注册即可搜索
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="h-3.5 w-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                深度分析免费体验
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="h-3.5 w-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                每日 3 次免费分析
              </span>
            </div>
          </div>
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl" />

      {/* ================================================================ */}
      {/* Opportunity Feed — 今日热门机会 */}
      {/* ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              今日热门机会
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              基于 {featured.length} 个热门项目的综合评分排序
            </p>
          </div>
          <Link
            href="/opportunities"
            className="shrink-0 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            查看全部 &rarr;
          </Link>
        </div>
        <div className="mt-6">
          <OpportunityFeed projects={featured} />
        </div>
      </section>

      <Separator className="mx-auto max-w-7xl" />

      {/* ================================================================ */}
      {/* 热门项目（按浏览量） */}
      {/* ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              热门项目
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              浏览量最高的赚钱项目分析
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hot.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* ================================================================ */}
      {/* 最新项目 */}
      {/* ================================================================ */}
      <section className="bg-zinc-50 py-16 dark:bg-zinc-900/50 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                最新项目
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                最近收录的赚钱案例
              </p>
            </div>
            <Link
              href="/cases"
              className="shrink-0 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              浏览案例库 &rarr;
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* CTA Section */}
      {/* ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 px-6 py-14 text-center shadow-xl sm:px-12 lg:px-20">
          {/* Background pattern */}
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-[0.12]" />

          <div className="relative">
            <h2 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
              准备好发现你的第一个赚钱项目了吗？
            </h2>
            <p className="mt-4 text-base text-indigo-100">
              输入一个项目名，让 AI 为你生成完整的分析和执行路线图
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/project/analyze"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-8 text-sm font-semibold text-indigo-700 shadow-sm transition-all hover:bg-indigo-50 hover:shadow-md"
              >
                开始分析项目
              </Link>
              <Link
                href="/pricing"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-indigo-400/40 px-8 text-sm font-medium text-white transition-all hover:bg-white/10"
              >
                查看定价
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
