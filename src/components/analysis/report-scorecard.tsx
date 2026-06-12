'use client';

import type { ProjectScore } from '@/types/project';
import { cn } from '@/lib/utils';

interface ReportScorecardProps {
  score: ProjectScore;
}

export function ReportScorecard({ score }: ReportScorecardProps) {
  const items = [
    { label: '需求度', value: score.demand, desc: '市场需求强度' },
    { label: '竞争度', value: 100 - score.competition, desc: '竞争越小越好', raw: score.competition },
    { label: '启动成本', value: score.startup_cost, desc: '成本越低越好' },
    { label: '回本周期', value: score.payback_period, desc: '回本越快越好' },
    { label: '技术门槛', value: score.tech_threshold, desc: '门槛越低越好' },
  ];

  const overall = score.overall;

  return (
    <div>
      {/* Overall Score */}
      <div className="mb-8 flex flex-col items-center sm:flex-row sm:gap-8">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8"
              className="text-zinc-100 dark:text-zinc-800" />
            <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8"
              strokeDasharray={`${(overall / 100) * 327} 327`}
              strokeLinecap="round"
              className={cn(
                'transition-all duration-1000 ease-out',
                overall >= 80 ? 'text-emerald-500' : overall >= 60 ? 'text-amber-500' : 'text-red-500'
              )}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{overall}</span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">综合评分</span>
          </div>
        </div>

        <div className="mt-4 text-center sm:mt-0 sm:text-left">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">综合评估</h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {overall >= 85
              ? '强烈推荐 — 市场需求旺盛，启动成本低，竞争格局良好'
              : overall >= 70
                ? '推荐 — 有一定市场空间，适合有执行力的创业者'
                : '谨慎考虑 — 建议充分调研后入场'}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              高
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              中
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              低
            </span>
          </div>
        </div>
      </div>

      {/* Dimension Scores */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const color =
            item.value >= 80 ? 'bg-emerald-500' : item.value >= 60 ? 'bg-amber-500' : 'bg-red-500';
          return (
            <div
              key={item.label}
              className="rounded-xl border border-zinc-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {item.label}
                </span>
                <span className={cn(
                  'text-sm font-bold',
                  item.value >= 80 ? 'text-emerald-600 dark:text-emerald-400' : 
                  item.value >= 60 ? 'text-amber-600 dark:text-amber-400' : 
                  'text-red-600 dark:text-red-400'
                )}>
                  {item.value}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className={cn('h-full rounded-full transition-all duration-700', color)}
                  style={{ width: `${item.value}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-zinc-400 dark:text-zinc-500">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
