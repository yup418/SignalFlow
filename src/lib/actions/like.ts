'use server';

import { createClient as createServerClient, getUser } from '@/lib/supabase/server';

export interface LikeResult {
  liked: boolean;
  likesCount: number;
  error?: string;
}

export async function toggleLikeAction(projectId: string): Promise<LikeResult> {
  const { data: { user }, isDev } = await getUser();
  if (isDev || !user) {
    return { liked: false, likesCount: 0, error: '请先登录' };
  }

  const supabase = await createServerClient();
  if (!supabase) {
    return { liked: false, likesCount: 0, error: '认证服务未配置' };
  }

  try {
    const { data, error } = await supabase.rpc('toggle_like', {
      target_project_id: projectId,
      target_user_id: user.id,
    });

    if (error) throw error;

    // 获取最新点赞数
    const { data: project } = await supabase
      .from('project')
      .select('likes_count')
      .eq('id', projectId)
      .single();

    return {
      liked: data as boolean,
      likesCount: project?.likes_count ?? 0,
    };
  } catch (err) {
    console.error('[Like] 操作失败:', err);
    return { liked: false, likesCount: 0, error: '操作失败' };
  }
}
