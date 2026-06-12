import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || '';
}

function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
}

export async function createClient() {
  const supabaseUrl = getSupabaseUrl();
  const supabaseAnonKey = getSupabaseAnonKey();

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('[Supabase Server] 未配置环境变量，使用开发模式');
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // 只读上下文中忽略 set 错误
        }
      },
    },
  });
}

/**
 * 获取当前登录用户（开发模式下返回模拟用户）
 */
export async function getUser() {
  const supabase = await createClient();
  if (!supabase) {
    return { data: { user: null }, isDev: true };
  }

  const { data: { user } } = await supabase.auth.getUser();
  return { data: { user }, isDev: false };
}

/**
 * 获取当前用户 profile
 */
export async function getUserProfile(userId: string) {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  return data;
}
