import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import type { Project } from '@/types/project';

interface CaseCardProps {
  project: Project;
}

export function CaseCard({ project }: CaseCardProps) {
  return (
    <Link href={`/cases/${project.id}`}>
      <div className="group flex h-full flex-col rounded-2xl border border-zinc-100 bg-white p-5 transition-all duration-200 hover:border-indigo-100 hover:shadow-md hover:shadow-indigo-500/5 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-indigo-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-zinc-900 transition-colors group-hover:text-indigo-600 dark:text-zinc-50 dark:group-hover:text-indigo-400">
              {project.name}
            </h3>
            {project.category && (
              <Badge variant="secondary" className="mt-1.5 bg-zinc-100 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                {project.category}
              </Badge>
            )}
          </div>
          {project.score_overall && (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-50 to-purple-50 text-sm font-bold text-indigo-600 dark:from-indigo-950 dark:to-purple-950 dark:text-indigo-400">
              {project.score_overall}
            </div>
          )}
        </div>

        {/* Description */}
        {project.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            {project.description}
          </p>
        )}

        {/* Tags */}
        {project.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-md bg-zinc-50 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Stats */}
        <div className="mt-4 flex items-center gap-3 border-t border-zinc-50 pt-3 text-xs text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
          <span className="flex items-center gap-1">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            </svg>
            {project.view_count}
          </span>
          <span className="flex items-center gap-1">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
            </svg>
            {project.likes_count}
          </span>
          {project.source_platform && (
            <span className="ml-auto truncate">{project.source_platform}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
