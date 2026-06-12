// ============================================================================
// DeepSeek API 客户端
// 功能：API 调用封装、重试、超时、日志、Token 统计
// ============================================================================

import type { ChatMessage, ChatRequest, ChatResponse, TokenUsage, AILogEntry } from './types';

// ============================================================================
// 配置
// ============================================================================

const CONFIG = {
  apiKey: () => process.env.DEEPSEEK_API_KEY || '',
  baseUrl: 'https://api.deepseek.com/v1/chat/completions',
  model: 'deepseek-chat',
  maxRetries: 3,
  timeoutMs: 60000,
  maxTokens: 4096,
};

// ============================================================================
// 日志收集器
// ============================================================================

export class AILogger {
  private logs: AILogEntry[] = [];
  private projectName: string;

  constructor(projectName: string) {
    this.projectName = projectName;
  }

  add(entry: Omit<AILogEntry, 'projectName'>) {
    this.logs.push({ ...entry, projectName: this.projectName });
    const status = entry.success ? '✓' : '✗';
    console.log(
      `[AI] ${status} Step ${entry.step}/${entry.stepName} | ` +
      `输入:${entry.inputTokens} 输出:${entry.outputTokens} 总:${entry.totalTokens} | ` +
      `${entry.durationMs}ms${entry.error ? ` | 错误: ${entry.error}` : ''}`
    );
  }

  getSummary(): string {
    const total = this.logs.reduce((s, l) => s + l.totalTokens, 0);
    const duration = this.logs.reduce((s, l) => s + l.durationMs, 0);
    const success = this.logs.filter((l) => l.success).length;
    const failed = this.logs.filter((l) => !l.success).length;
    return (
      `[AI] 分析完成 | 项目: ${this.projectName} | ` +
      `步骤: ${success}/${this.logs.length} 成功${failed > 0 ? `, ${failed} 失败` : ''} | ` +
      `总Token: ${total} | 总耗时: ${(duration / 1000).toFixed(1)}s`
    );
  }

  getLogs(): AILogEntry[] {
    return [...this.logs];
  }

  getTotalTokens(): number {
    return this.logs.reduce((s, l) => s + l.totalTokens, 0);
  }
}

// ============================================================================
// 自定义错误
// ============================================================================

export class AIError extends Error {
  constructor(
    message: string,
    public code: 'TIMEOUT' | 'RATE_LIMIT' | 'API_ERROR' | 'PARSE_ERROR' | 'AUTH_ERROR' | 'NETWORK_ERROR'
  ) {
    super(message);
    this.name = 'AIError';
  }
}

// ============================================================================
// 核心请求函数
// ============================================================================

async function makeRequest(
  messages: ChatMessage[],
  options?: {
    temperature?: number;
    maxTokens?: number;
    responseFormat?: 'text' | 'json_object';
  }
): Promise<{ content: string; usage: TokenUsage }> {
  const apiKey = CONFIG.apiKey();
  if (!apiKey) {
    throw new AIError('DEEPSEEK_API_KEY 未配置', 'AUTH_ERROR');
  }

  const body: ChatRequest = {
    model: CONFIG.model,
    messages,
    temperature: options?.temperature ?? 0.5,
    max_tokens: options?.maxTokens ?? CONFIG.maxTokens,
  };

  if (options?.responseFormat === 'json_object') {
    body.response_format = { type: 'json_object' };
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < CONFIG.maxRetries; attempt++) {
    if (attempt > 0) {
      const delay = Math.min(1000 * Math.pow(2, attempt) + Math.random() * 1000, 10000);
      console.log(`[AI] 重试 #${attempt + 1}，等待 ${Math.round(delay)}ms...`);
      await new Promise((r) => setTimeout(r, delay));
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CONFIG.timeoutMs);

    try {
      const startTime = Date.now();
      const response = await fetch(CONFIG.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const durationMs = Date.now() - startTime;

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '');
        if (response.status === 401) {
          throw new AIError('API Key 认证失败', 'AUTH_ERROR');
        }
        if (response.status === 429) {
          throw new AIError(`请求频率超限: ${errorBody}`, 'RATE_LIMIT');
        }
        throw new AIError(
          `API 返回 ${response.status}: ${errorBody || response.statusText}`,
          'API_ERROR'
        );
      }

      const data: ChatResponse = await response.json();

      if (!data.choices?.[0]?.message?.content) {
        throw new AIError('API 返回空内容', 'API_ERROR');
      }

      return {
        content: data.choices[0].message.content,
        usage: data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
      };
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err instanceof Error ? err : new Error(String(err));

      if (err instanceof AIError) {
        if (err.code === 'AUTH_ERROR') throw err;
        if (err.code === 'RATE_LIMIT' && attempt < CONFIG.maxRetries - 1) continue;
        if (err.code === 'TIMEOUT' && attempt < CONFIG.maxRetries - 1) continue;
        throw err;
      }

      if (err instanceof DOMException && err.name === 'AbortError') {
        if (attempt < CONFIG.maxRetries - 1) continue;
        throw new AIError(`请求超时（${CONFIG.timeoutMs}ms）`, 'TIMEOUT');
      }

      if (attempt < CONFIG.maxRetries - 1) continue;
      throw new AIError(`网络错误: ${lastError.message}`, 'NETWORK_ERROR');
    }
  }

  throw new AIError(
    `请求失败（重试 ${CONFIG.maxRetries} 次后）: ${lastError?.message}`,
    'NETWORK_ERROR'
  );
}

// ============================================================================
// 公开 API
// ============================================================================

/** 发送聊天请求，返回内容文本 + Token 使用量 */
export async function chat(
  messages: ChatMessage[],
  options?: {
    temperature?: number;
    maxTokens?: number;
    responseFormat?: 'text' | 'json_object';
  }
): Promise<{ content: string; usage: TokenUsage }> {
  return makeRequest(messages, options);
}

/** 提取 JSON 内容（处理 markdown 代码块包裹的情况） */
export function extractJson(raw: string): Record<string, unknown> {
  // 尝试直接解析
  try {
    return JSON.parse(raw);
  } catch {
    // 忽略
  }

  // 尝试从 markdown 代码块中提取
  const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[1].trim());
    } catch {
      // 忽略
    }
  }

  // 尝试提取第一个 { 到最后一个 } 之间的内容
  const braceMatch = raw.match(/\{[\s\S]*\}/);
  if (braceMatch) {
    try {
      return JSON.parse(braceMatch[0]);
    } catch {
      // 忽略
    }
  }

  throw new AIError('无法从响应中提取有效 JSON', 'PARSE_ERROR');
}

/** 获取当前模型名称 */
export function getModelName(): string {
  return CONFIG.model;
}
