'use client';

import type { ProjectRoadmap } from '@/types/project';

interface ReportRoadmapProps {
  roadmap: ProjectRoadmap;
}

const PHASES = [
  { key: 'day_1_3' as const, label: '第 1-3 天', subtitle: '调研 & 准备', icon: '01' },
  { key: 'day_7' as const, label: '第 7 天', subtitle: 'MVP & 首个用户', icon: '02' },
  { key: 'day_30' as const, label: '第 30 天', subtitle: '增长 & 收入', icon: '03' },
  { key: 'day_90' as const, label: '第 90 天', subtitle: '规模化', icon: '04' },
];

export function ReportRoadmap({ roadmap }: ReportRoadmapProps) {
  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-5 top-0 h-full w-px bg-gradient-to-b from-indigo-200 via-purple-200 to-zinc-200 dark:from-indigo-800 dark:via-purple-800 dark:to-zinc-800" />

      <div className="space-y-8">
        {PHASES.map((phase, i) => {
          const content = roadmap[phase.key];
          return (
            <div key={phase.key} className="relative pl-14">
              {/* Circle marker */}
              <div className="absolute left-3.5 top-0 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-indigo-500 to-purple-600 dark:border-zinc-950">
                <div className="h-1.5 w-1.5 rounded-full bg-white" />
              </div>

              {/* Phase header */}
              <div className="mb-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  <span>{phase.icon}</span>
                  <span>{phase.label}</span>
                </div>
                <span className="ml-2 text-xs text-zinc-400 dark:text-zinc-500">{phase.subtitle}</span>
              </div>

              {/* Content */}
              <div className="rounded-xl border border-zinc-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {content}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
