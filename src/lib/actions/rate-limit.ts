'use server';

import { createClient as createServerClient, getUser } from '@/lib/supabase/server';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  error?: string;
}

const DAILY_FREE_LIMIT = 3;

/**
 * 检查当前用户的分析配额
 * Supabase 未配置时：允许所有请求（开发模式）
 */
export async function checkRateLimit(): Promise<RateLimitResult> {
  const { data: { user }, isDev } = await getUser();

  if (isDev || !user) {
    return { allowed: true, remaining: 999, limit: DAILY_FREE_LIMIT };
  }

  const supabase = await createServerClient();
  if (!supabase) {
    return { allowed: true, remaining: 999, limit: DAILY_FREE_LIMIT };
  }

  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('vip_type, daily_count, last_reset_at')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return { allowed: true, remaining: 999, limit: DAILY_FREE_LIMIT };
    }

    if (profile.vip_type === 'pro' || profile.vip_type === 'vip' || profile.vip_type === 'admin') {
      return { allowed: true, remaining: 999, limit: DAILY_FREE_LIMIT };
    }

    const today = new Date().toISOString().split('T')[0];
    const lastReset = profile.last_reset_at;
    const needsReset = !lastReset || lastReset < today;

    if (needsReset) {
      await supabase
        .from('profiles')
        .update({ daily_count: 0, last_reset_at: today })
        .eq('id', user.id);

      return { allowed: true, remaining: DAILY_FREE_LIMIT, limit: DAILY_FREE_LIMIT };
    }

    const remaining = Math.max(0, DAILY_FREE_LIMIT - (profile.daily_count || 0));

    if (remaining <= 0) {
      return {
        allowed: false,
        remaining: 0,
        limit: DAILY_FREE_LIMIT,
        error: `今日免费分析次数已用完（${DAILY_FREE_LIMIT}次），升级 PRO 获取无限分析`,
      };
    }

    return { allowed: true, remaining, limit: DAILY_FREE_LIMIT };
  } catch (err) {
    console.error('[RateLimit] 检查失败:', err);
    return { allowed: true, remaining: 999, limit: DAILY_FREE_LIMIT };
  }
}

/**
 * 消耗一次分析配额
 */
export async function consumeQuota(): Promise<void> {
  const { data: { user }, isDev } = await getUser();
  if (isDev || !user) return;

  const supabase = await createServerClient();
  if (!supabase) return;

  try {
    await supabase
      .from('profiles')
      .update({
        daily_count: 1 as unknown as number,
        last_reset_at: new Date().toISOString().split('T')[0],
      })
      .eq('id', user.id);
  } catch {
    console.warn('[RateLimit] 配额更新失败（非关键）');
  }
}
