'use client';

import { createBrowserClient } from '@supabase/ssr';

function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || '';
}

function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
}

export function createClient() {
  const supabaseUrl = getSupabaseUrl();
  const supabaseAnonKey = getSupabaseAnonKey();

  if (!supabaseUrl || !supabaseAnonKey) {
    if (typeof window !== 'undefined') {
      console.warn('[Supabase] 未配置环境变量，使用开发模式');
    }
    return null;
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

export { createClient as createSupabaseClient };
