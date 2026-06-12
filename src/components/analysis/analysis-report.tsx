'use client';

import { useRef, useCallback } from 'react';
import type { Project } from '@/types/project';
import { MarkdownContent } from './markdown-content';
import { ReportScorecard } from './report-scorecard';
import { ReportRoadmap } from './report-roadmap';
import { ReportToolbar } from './report-toolbar';

interface AnalysisReportProps {
  project: Project;
}

type SectionDef = {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  icon: string;
  content: React.ReactNode;
};

export function AnalysisReport({ project }: AnalysisReportProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const analysis = project.analysis_result;

  const handleCopyAll = useCallback(() => {
    if (!analysis) return;
    const text = buildReportText(project, analysis);
    navigator.clipboard.writeText(text);
  }, [project, analysis]);

  if (!analysis) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
          <svg className="h-8 w-8 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">分析未完成</h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          该项目仍在分析中或尚未触发分析，请稍后再试。
        </p>
      </div>
    );
  }

  const sections: SectionDef[] = [
    {
      id: 'overview',
      num: '01',
      title: '项目介绍',
      subtitle: 'Project Overview',
      icon: '🔍',
      content: (
        <div className="space-y-4">
          <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            {analysis.overview}
          </p>
          {project.tags && project.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'market',
      num: '02',
      title: '市场需求分析',
      subtitle: 'Market Analysis',
      icon: '📊',
      content: (
        <div className="space-y-5">
          <MarkdownContent content={analysis.market.demand} />

          <div>
            <h4 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">目标用户</h4>
            <div className="flex flex-wrap gap-2">
              {analysis.market.target_users.map((u) => (
                <span key={u} className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                  {u}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">用户痛点</h4>
            <ul className="space-y-2">
              {analysis.market.pain_points.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'competition',
      num: '03',
      title: '竞争分析',
      subtitle: 'Competition Analysis',
      icon: '⚔️',
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="text-xs font-medium text-zinc-400 dark:text-zinc-500">竞争程度</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{analysis.competition.level}</span>
                <span className={analysis.competition.level === '低' ? 'text-emerald-500' : analysis.competition.level === '中等' ? 'text-amber-500' : 'text-red-500'}>
                  ●
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-zinc-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="text-xs font-medium text-zinc-400 dark:text-zinc-500">核心优势</div>
              <div className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {analysis.competition.advantage}
              </div>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">主要玩家</h4>
            <div className="flex flex-wrap gap-2">
              {analysis.competition.players.map((p) => (
                <span key={p} className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                  {p}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">市场空白</h4>
            <p className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/50 dark:text-amber-300">
              {analysis.competition.gap}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'business',
      num: '04',
      title: '商业模式',
      subtitle: 'Business Model',
      icon: '💼',
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="text-xs font-medium text-zinc-400 dark:text-zinc-500">商业模型</div>
              <div className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">{analysis.business.model}</div>
            </div>
            <div className="rounded-xl border border-zinc-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="text-xs font-medium text-zinc-400 dark:text-zinc-500">收费方式</div>
              <div className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">{analysis.business.how_to_charge}</div>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">成交策略</h4>
            <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              {analysis.business.closing_method.split(' → ').map((step, i, arr) => (
                <span key={step} className="flex items-center gap-2">
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{step}</span>
                  {i < arr.length - 1 && (
                    <svg className="h-4 w-4 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                    </svg>
                  )}
                </span>
              ))}
            </div>
          </div>

          {analysis.pricing && (
            <div>
              <h4 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">定价策略</h4>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { tier: '免费版', price: analysis.pricing.free, color: 'bg-zinc-50 border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700' },
                  { tier: '基础版', price: analysis.pricing.basic, color: 'bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700' },
                  { tier: '专业版', price: analysis.pricing.pro, color: 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950 dark:border-indigo-800' },
                  { tier: '企业版', price: analysis.pricing.enterprise, color: 'bg-purple-50 border-purple-200 dark:bg-purple-950 dark:border-purple-800' },
                ].map(({ tier, price, color }) => (
                  <div key={tier} className={`rounded-xl border p-4 ${color}`}>
                    <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{tier}</div>
                    <div className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">{price}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'acquisition',
      num: '05',
      title: '获客方案',
      subtitle: 'Customer Acquisition',
      icon: '📈',
      content: (
        <div className="space-y-5">
          {analysis.acquisition.channels && (
            <div>
              <h4 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">获客渠道</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.acquisition.channels.map((ch) => (
                  <span key={ch} className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <h4 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">第一个客户从哪来</h4>
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/50">
              <p className="text-sm leading-relaxed text-emerald-800 dark:text-emerald-300">
                {analysis.acquisition.first_customer}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'roadmap',
      num: '06',
      title: '执行路线图',
      subtitle: 'Execution Roadmap',
      icon: '🗺️',
      content: <ReportRoadmap roadmap={analysis.roadmap} />,
    },
    {
      id: 'risk',
      num: '07',
      title: '风险评估',
      subtitle: 'Risk Assessment',
      icon: '⚠️',
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-red-100 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/50">
              <div className="flex items-center gap-2">
                <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
                <span className="text-sm font-semibold text-red-800 dark:text-red-300">最大风险</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-red-700 dark:text-red-400">
                {analysis.risk.biggest_risk}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/50">
              <div className="flex items-center gap-2">
                <svg className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                </svg>
                <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">最大机会</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-emerald-700 dark:text-emerald-400">
                {analysis.risk.biggest_opportunity}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-100 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">是否值得进入</h4>
            <div className="mt-2 flex items-center gap-3">
              <span className={analysis.risk.entry_difficulty === '低' || analysis.risk.entry_difficulty === '极低'
                ? 'inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                : analysis.risk.entry_difficulty === '中'
                  ? 'inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                  : 'inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-400'
              }>
                {analysis.risk.entry_difficulty}门槛
              </span>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                综合评估：
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  {analysis.risk.entry_difficulty === '低' || analysis.risk.entry_difficulty === '极低' ? '非常适合入门' : '有一定挑战但可行'}
                </span>
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'score',
      num: '08',
      title: '综合评分',
      subtitle: 'Overall Score',
      icon: '🏆',
      content: <ReportScorecard score={analysis.score} />,
    },
  ];

  return (
    <div className="pb-20" ref={reportRef}>
      <ReportToolbar
        projectName={project.name}
        reportRef={reportRef}
        onCopyAll={handleCopyAll}
      />

      {/* Report Header */}
      <div className="border-b border-zinc-100 bg-gradient-to-b from-white to-zinc-50 pb-10 pt-10 dark:border-zinc-800 dark:from-zinc-950 dark:to-zinc-900/50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-3 py-1 text-xs font-medium text-white">
              分析报告
            </span>
            {project.category && (
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                {project.category}
              </span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            {project.name}
          </h1>
          {project.description && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-500 dark:text-zinc-400">
              {project.description}
            </p>
          )}
          <div className="mt-4 flex items-center gap-4 text-xs text-zinc-400 dark:text-zinc-500">
            <span>综合评分 {analysis.score.overall}/100</span>
            {project.view_count > 0 && <span>· {project.view_count} 次浏览</span>}
          </div>
        </div>
      </div>

      {/* Report Sections */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 py-10 first:pt-10"
            >
              {/* Section Header */}
              <div className="mb-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-50 text-xs font-bold text-zinc-600 dark:from-zinc-800 dark:to-zinc-900 dark:text-zinc-400">
                    {section.num}
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                      {section.icon} {section.title}
                    </h2>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500">{section.subtitle}</p>
                  </div>
                </div>
              </div>

              {/* Section Content */}
              <div className="pl-0 sm:pl-11">
                {section.content}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Report Footer */}
      <div className="border-t border-zinc-100 dark:border-zinc-800">
        <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6">
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            此报告由 SignalFlow AI 自动生成，仅供参考。数据来源截至 {new Date().toLocaleDateString('zh-CN')}。
          </p>
        </div>
      </div>
    </div>
  );
}

function buildReportText(project: Project, analysis: NonNullable<Project['analysis_result']>): string {
  const lines: string[] = [];
  lines.push(`# ${project.name} — 项目分析报告`);
  lines.push(`分类：${project.category || '未分类'}`);
  lines.push('');
  lines.push('## 01 项目介绍');
  lines.push(analysis.overview);
  lines.push('');
  lines.push('## 02 市场需求分析');
  lines.push(analysis.market.demand);
  lines.push(`目标用户：${analysis.market.target_users.join('、')}`);
  lines.push(`用户痛点：${analysis.market.pain_points.join('、')}`);
  lines.push('');
  lines.push('## 03 竞争分析');
  lines.push(`竞争程度：${analysis.competition.level}`);
  lines.push(`主要玩家：${analysis.competition.players.join('、')}`);
  lines.push(`市场空白：${analysis.competition.gap}`);
  lines.push(`核心优势：${analysis.competition.advantage}`);
  lines.push('');
  lines.push('## 04 商业模式');
  lines.push(`模式：${analysis.business.model}`);
  lines.push(`收费方式：${analysis.business.how_to_charge}`);
  lines.push(`成交策略：${analysis.business.closing_method}`);
  if (analysis.pricing) {
    lines.push(`定价：免费版 ${analysis.pricing.free} | 基础版 ${analysis.pricing.basic} | 专业版 ${analysis.pricing.pro} | 企业版 ${analysis.pricing.enterprise}`);
  }
  lines.push('');
  lines.push('## 05 获客方案');
  lines.push(`渠道：${analysis.acquisition.channels.join('、')}`);
  lines.push(`首个客户：${analysis.acquisition.first_customer}`);
  lines.push('');
  lines.push('## 06 执行路线图');
  lines.push(`第1-3天：${analysis.roadmap.day_1_3}`);
  lines.push(`第7天：${analysis.roadmap.day_7}`);
  lines.push(`第30天：${analysis.roadmap.day_30}`);
  lines.push(`第90天：${analysis.roadmap.day_90}`);
  lines.push('');
  lines.push('## 07 风险评估');
  lines.push(`最大风险：${analysis.risk.biggest_risk}`);
  lines.push(`最大机会：${analysis.risk.biggest_opportunity}`);
  lines.push(`进入门槛：${analysis.risk.entry_difficulty}`);
  lines.push('');
  lines.push('## 08 综合评分');
  lines.push(`需求度 ${analysis.score.demand}/100 | 竞争度 ${analysis.score.competition}/100 | 启动成本 ${analysis.score.startup_cost}/100 | 回本周期 ${analysis.score.payback_period}/100 | 技术门槛 ${analysis.score.tech_threshold}/100`);
  lines.push(`综合评分：${analysis.score.overall}/100`);
  lines.push('');
  lines.push(`—— 由 SignalFlow AI 生成`);
  return lines.join('\n');
}
