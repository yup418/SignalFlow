import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { Project } from '@/types/project';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: Project;
  variant?: 'default' | 'compact';
}

export function ProjectCard({ project, variant = 'default' }: ProjectCardProps) {
  const scores = project.analysis_result?.score;

  return (
    <Link href={`/project/${project.id}`}>
      <Card
        className={cn(
          'group h-full cursor-pointer border-zinc-200 transition-all duration-200 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-500/5 dark:border-zinc-800 dark:hover:border-indigo-800',
          variant === 'compact' ? 'p-4' : ''
        )}
      >
        <CardContent className={cn(variant === 'default' && 'p-5')}>
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-base font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-50 dark:group-hover:text-indigo-400">
                {project.name}
              </h3>
              {project.category && (
                <Badge
                  variant="secondary"
                  className="mt-1.5 bg-zinc-100 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                >
                  {project.category}
                </Badge>
              )}
            </div>

            {/* Score */}
            {scores?.overall && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-50 to-purple-50 text-sm font-bold text-indigo-600 dark:from-indigo-950 dark:to-purple-950 dark:text-indigo-400">
                {scores.overall}
              </div>
            )}
          </div>

          {/* Description */}
          {project.description && variant === 'default' && (
            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
              {project.description}
            </p>
          )}

          {/* Score bars */}
          {scores && variant === 'default' && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <ScoreBar label="需求" value={scores.demand} color="bg-emerald-500" />
              <ScoreBar label="竞争" value={100 - scores.competition} color="bg-amber-500" />
              <ScoreBar label="启动" value={scores.startup_cost} color="bg-blue-500" />
            </div>
          )}

          {/* Footer */}
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
            {project.source_platform && (
              <span className="truncate">{project.source_platform}</span>
            )}
            {project.source_platform && <span>·</span>}
            <span>{project.view_count} 次浏览</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
        <span className="font-medium text-zinc-700 dark:text-zinc-300">{value}</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <div
          className={cn('h-full rounded-full transition-all duration-500', color)}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
