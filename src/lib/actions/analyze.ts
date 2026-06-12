'use server';

import { analyzeProject, generateAnalysisHash } from '@/lib/ai/service';
import { AIError } from '@/lib/ai/client';
import { checkRateLimit, consumeQuota } from './rate-limit';
import type { Project } from '@/types/project';

const CACHED_PROJECTS: Record<string, string> = {
  'ai简历优化': '1',
  'ai儿童绘本': '2',
  'ai宠物写真': '3',
  'ai图文带货': '4',
  'cursor代开发': '5',
};

const memoryStore: Map<string, Project> = new Map();

async function loadSeedData() {
  if (memoryStore.size > 0) return;
  try {
    const { getFeaturedProjects } = await import('@/lib/data/projects');
    const seeds = await getFeaturedProjects();
    for (const p of seeds) {
      if (p.analysis_result) {
        memoryStore.set(p.name.toLowerCase(), p);
      }
    }
  } catch {
    console.warn('[Action] 种子数据加载失败');
  }
}

export interface AnalyzeResult {
  projectId: string;
  isFromCache: boolean;
}

export interface AnalyzeError {
  error: string;
  code: string;
}

export async function analyzeProjectAction(
  projectName: string
): Promise<AnalyzeResult | AnalyzeError> {
  try {
    const name = projectName.trim();
    if (!name) {
      return { error: '请输入项目名称', code: 'EMPTY_NAME' };
    }

    // ====================================================================
    // 限流检查
    // ====================================================================
    const rateCheck = await checkRateLimit();
    if (!rateCheck.allowed) {
      return { error: rateCheck.error || '今日分析次数已用完', code: 'RATE_LIMIT' };
    }

    console.log(`[Action] 开始分析: "${name}" | 剩余配额: ${rateCheck.remaining}`);

    // ====================================================================
    // 缓存检查
    // ====================================================================
    await loadSeedData();
    const cached = memoryStore.get(name.toLowerCase());
    const cachedKey = CACHED_PROJECTS[name.toLowerCase()];

    if (cached || cachedKey) {
      console.log(`[Action] 命中缓存: "${name}"`);
      return {
        projectId: cached?.id || cachedKey || '',
        isFromCache: true,
      };
    }

    // ====================================================================
    // AI 分析
    // ====================================================================
    console.log(`[Action] 调用 DeepSeek: "${name}"`);
    const { analysis, tokensUsed } = await analyzeProject(name);

    // 消耗配额
    await consumeQuota();

    // 保存到内存缓存
    const projectId = `ai_${Date.now()}`;
    const project: Project = {
      id: projectId,
      name,
      category: null,
      description: analysis.overview.slice(0, 100),
      tags: [],
      view_count: 0,
      likes_count: 0,
      content_markdown: null,
      analysis_result: analysis,
      score_overall: String(analysis.score.overall),
      source_platform: 'AI 分析',
      is_featured: false,
      created_at: new Date().toISOString(),
    };
    memoryStore.set(name.toLowerCase(), project);

    console.log(`[Action] 完成 | ID: ${projectId} | Token: ${tokensUsed}`);
    return { projectId, isFromCache: false };
  } catch (err) {
    console.error('[Action] 失败:', err);
    if (err instanceof AIError) {
      return { error: err.message, code: err.code };
    }
    return {
      error: err instanceof Error ? err.message : '分析过程中发生未知错误',
      code: 'UNKNOWN',
    };
  }
}

export async function getAnalysisResult(projectId: string): Promise<Project | null> {
  await loadSeedData();
  for (const [, project] of memoryStore) {
    if (project.id === projectId) return project;
  }
  return null;
}
