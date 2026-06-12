'use server';

import { createClient as createServerClient, getUser } from '@/lib/supabase/server';

export interface FavoriteResult {
  favorited: boolean;
  error?: string;
}

export async function toggleFavoriteAction(projectId: string): Promise<FavoriteResult> {
  const { data: { user }, isDev } = await getUser();
  if (isDev || !user) {
    return { favorited: false, error: '请先登录' };
  }

  const supabase = await createServerClient();
  if (!supabase) {
    return { favorited: false, error: '认证服务未配置' };
  }

  try {
    // 检查是否已收藏
    const { data: existing } = await supabase
      .from('favorite')
      .select('id')
      .eq('user_id', user.id)
      .eq('project_id', projectId)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('favorite')
        .delete()
        .eq('id', existing.id);
      return { favorited: false };
    } else {
      await supabase
        .from('favorite')
        .insert({ user_id: user.id, project_id: projectId });
      return { favorited: true };
    }
  } catch (err) {
    console.error('[Favorite] 操作失败:', err);
    return { favorited: false, error: '操作失败' };
  }
}
