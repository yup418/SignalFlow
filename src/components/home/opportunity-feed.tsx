'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/project';

interface OpportunityFeedProps {
  projects: Project[];
}

export function OpportunityFeed({ projects }: OpportunityFeedProps) {
  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-200 p-12 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-400 dark:text-zinc-500">
          暂无热门机会，敬请期待
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {projects.map((project, index) => (
        <OpportunityRow key={project.id} project={project} rank={index + 1} />
      ))}
      <div className="pt-2 text-center">
        <Link
          href="/opportunities"
          className="inline-flex items-center text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400"
        >
          查看全部机会 &rarr;
        </Link>
      </div>
    </div>
  );
}

function OpportunityRow({ project, rank }: { project: Project; rank: number }) {
  const scores = project.analysis_result?.score;

  return (
    <Link href={`/project/${project.id}`}>
      <div
        className={cn(
          'group flex items-center gap-4 rounded-xl border border-zinc-100 bg-white px-5 py-4 transition-all duration-200 hover:border-indigo-100 hover:shadow-md hover:shadow-indigo-500/5 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-indigo-900'
        )}
      >
        {/* Rank */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-sm font-bold text-zinc-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-zinc-800 dark:text-zinc-500 dark:group-hover:bg-indigo-950 dark:group-hover:text-indigo-400">
          {rank}
        </div>

        {/* Name & Category */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-50 dark:group-hover:text-indigo-400">
              {project.name}
            </h3>
            {project.category && (
              <Badge
                variant="secondary"
                className="hidden shrink-0 bg-zinc-100 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 sm:inline-flex"
              >
                {project.category}
              </Badge>
            )}
          </div>
          {project.description && (
            <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400 dark:text-zinc-500">
              {project.description}
            </p>
          )}
        </div>

        {/* Scores */}
        {scores && (
          <div className="hidden items-center gap-4 sm:flex">
            <ScoreChip label="热度" value={scores.demand} />
            <ScoreChip
              label="竞争"
              value={100 - scores.competition}
              invert
            />
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-50 to-purple-50 text-sm font-bold text-indigo-600 dark:from-indigo-950 dark:to-purple-950 dark:text-indigo-400">
              {scores.overall}
            </div>
          </div>
        )}

        {/* Arrow */}
        <svg
          className="h-4 w-4 shrink-0 text-zinc-300 transition-all group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:text-zinc-600"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m8.25 4.5 7.5 7.5-7.5 7.5"
          />
        </svg>
      </div>
    </Link>
  );
}

function ScoreChip({
  label,
  value,
  invert,
}: {
  label: string;
  value: number;
  invert?: boolean;
}) {
  const color =
    value >= 80
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
      : value >= 60
        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
        : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400';

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium',
        color
      )}
    >
      <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
      <span>{value}</span>
    </div>
  );
}
