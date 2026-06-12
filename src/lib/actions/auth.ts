'use server';

import { redirect } from 'next/navigation';
import { createClient as createServerClient } from '@/lib/supabase/server';

export interface AuthResult {
  error?: string;
  success?: boolean;
}

/**
 * 注册
 */
export async function registerAction(
  _prev: AuthResult | null,
  formData: FormData
): Promise<AuthResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const nickname = formData.get('nickname') as string;

  if (!email || !password) {
    return { error: '邮箱和密码不能为空' };
  }
  if (password.length < 6) {
    return { error: '密码至少 6 位' };
  }

  const supabase = await createServerClient();

  if (!supabase) {
    console.warn('[Auth] Supabase 未配置，使用开发模式');
    return { error: '认证服务尚未配置，请先设置 Supabase 环境变量' };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: nickname || email.split('@')[0] },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user?.identities?.length === 0) {
    return { error: '该邮箱已注册' };
  }

  return { success: true };
}

/**
 * 登录
 */
export async function loginAction(
  _prev: AuthResult | null,
  formData: FormData
): Promise<AuthResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: '邮箱和密码不能为空' };
  }

  const supabase = await createServerClient();

  if (!supabase) {
    return { error: '认证服务尚未配置，请先设置 Supabase 环境变量' };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect('/profile');
}

/**
 * 退出登录
 */
export async function logoutAction(): Promise<void> {
  const supabase = await createServerClient();

  if (supabase) {
    await supabase.auth.signOut();
  }

  redirect('/');
}
