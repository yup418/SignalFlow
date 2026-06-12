// ============================================================================
// AI 分析编排服务
// 8-Prompt 管道：逐步深入，上下文全量积累
// ============================================================================

import { chat, extractJson, AILogger, AIError } from './client';
import { PIPELINE_STEPS } from './prompts';
import { getModelName } from './client';
import type { ProjectAnalysis } from '@/types/project';

// ============================================================================
// 核心分析函数
// ============================================================================

/**
 * 对项目进行完整 AI 分析（8-Prompt 管道）
 * @param projectName - 项目名称
 * @returns 完整的 ProjectAnalysis 对象 + Token 统计
 */
export async function analyzeProject(projectName: string): Promise<{
  analysis: ProjectAnalysis;
  tokensUsed: number;
  logs: Array<{
    step: number;
    name: string;
    tokens: number;
    durationMs: number;
    success: boolean;
  }>;
}> {
  const logger = new AILogger(projectName);

  // 存储每步解析后的结果，用于合并
  const partialResults: Record<string, unknown>[] = [];

  // 存储每步的文本上下文，传递给下一步
  // Step 1 的上下文是项目名，后续逐步积累
  let accumulatedContext = projectName;

  const stepResults: Array<{
    step: number;
    name: string;
    tokens: number;
    durationMs: number;
    success: boolean;
  }> = [];

  for (const step of PIPELINE_STEPS) {
    const startTime = Date.now();

    try {
      // 当前步骤的 userPrompt 接收积累的上下文
      const userMessage = step.userPrompt(accumulatedContext);

      // 调用 DeepSeek
      const { content, usage } = await chat(
        [
          { role: 'system', content: step.systemPrompt },
          { role: 'user', content: userMessage },
        ],
        {
          temperature: step.temperature ?? 0.5,
          responseFormat: 'json_object',
        }
      );

      // 解析 JSON
      const parsed = extractJson(content);
      partialResults.push(parsed);

      // 关键：将当前步骤的结果合并到积累上下文中
      // 这样后续每个步骤都能看到前面所有步骤的输出
      const allSoFar = mergePartialResults(partialResults);
      accumulatedContext = JSON.stringify(allSoFar, null, 0);

      const durationMs = Date.now() - startTime;

      logger.add({
        step: step.index,
        stepName: step.name,
        inputTokens: usage.prompt_tokens,
        outputTokens: usage.completion_tokens,
        totalTokens: usage.total_tokens,
        durationMs,
        success: true,
        model: getModelName(),
      });

      stepResults.push({
        step: step.index,
        name: step.name,
        tokens: usage.total_tokens,
        durationMs,
        success: true,
      });
    } catch (err) {
      const durationMs = Date.now() - startTime;
      const errorMsg = err instanceof Error ? err.message : String(err);

      logger.add({
        step: step.index,
        stepName: step.name,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        durationMs,
        success: false,
        error: errorMsg,
        model: getModelName(),
      });

      stepResults.push({
        step: step.index,
        name: step.name,
        tokens: 0,
        durationMs,
        success: false,
      });

      // 前 3 步是关键步骤，失败则终止
      if (step.index <= 3) {
        throw new AIError(
          `分析在 "${step.name}" 步骤失败: ${errorMsg}`,
          'API_ERROR'
        );
      }

      // 后 5 步非关键，失败则跳过，使用默认值
      console.warn(`[AI] 非关键步骤 "${step.name}" 失败，跳过: ${errorMsg}`);
    }
  }

  // 合并所有 8 步结果为最终 ProjectAnalysis
  const finalAnalysis = fillDefaults(mergePartialResults(partialResults));

  logger.add({
    step: 0,
    stepName: '合并结果',
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    durationMs: 0,
    success: true,
    model: getModelName(),
  });

  console.log(logger.getSummary());

  return {
    analysis: finalAnalysis,
    tokensUsed: logger.getTotalTokens(),
    logs: stepResults,
  };
}

// ============================================================================
// 结果合并与默认值填充
// ============================================================================

/** 合并多个 JSON 片段为一个对象 */
function mergePartialResults(results: Record<string, unknown>[]): Record<string, unknown> {
  const merged: Record<string, unknown> = {};
  for (const r of results) {
    Object.assign(merged, r);
  }
  return merged;
}

/** 填充所有默认值，确保类型安全 */
function fillDefaults(partial: Record<string, unknown>): ProjectAnalysis {
  const a = partial as unknown as ProjectAnalysis;

  return {
    overview: a.overview || '暂无分析数据',

    market: a.market || {
      demand: '市场需求分析暂不可用',
      target_users: [],
      pain_points: [],
    },

    competition: a.competition || {
      level: '中等',
      players: [],
      gap: '',
      advantage: '',
    },

    business: a.business || {
      model: '',
      how_to_charge: '',
      closing_method: '',
    },

    pricing: a.pricing || {
      free: '',
      basic: '',
      pro: '',
      enterprise: '',
    },

    acquisition: a.acquisition || {
      channels: [],
      first_customer: '',
    },

    roadmap: a.roadmap || {
      day_1_3: '',
      day_7: '',
      day_30: '',
      day_90: '',
    },

    risk: a.risk || {
      biggest_risk: '',
      biggest_opportunity: '',
      entry_difficulty: '中',
    },

    score: a.score || {
      demand: 0,
      competition: 0,
      startup_cost: 0,
      payback_period: 0,
      tech_threshold: 0,
      overall: 0,
    },
  };
}

// ============================================================================
// 缓存 Hash 生成
// ============================================================================

export function generateAnalysisHash(projectName: string): string {
  let hash = 0;
  const normalized = projectName.trim().toLowerCase();
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return `proj_${Math.abs(hash).toString(36)}`;
}
