import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient as createServerClient, getUser } from '@/lib/supabase/server';
import { SITE_NAME } from '@/lib/utils/constants';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const { data: { user }, isDev } = await getUser();

  // Supabase 未配置 → 引导用户配置
  if (isDev && !user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900">
          <svg className="h-8 w-8 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
          </svg>
        </div>
        <h1 className="mt-4 text-xl font-bold text-zinc-900 dark:text-zinc-50">认证服务未配置</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          请配置 Supabase 环境变量以启用用户认证功能
        </p>
        <pre className="mt-6 inline-block rounded-xl bg-zinc-100 px-6 py-4 text-left text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          NEXT_PUBLIC_SUPABASE_URL=your-url{'\n'}
          NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
        </pre>
        <div className="mt-6">
          <Link href="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
            &larr; 返回首页
          </Link>
        </div>
      </div>
    );
  }

  // 未登录 → 重定向到登录页
  if (!user) {
    redirect('/login?redirect=/profile');
  }

  // 获取 profile
  const supabase = await createServerClient();
  let profile = null;
  if (supabase) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    profile = data;
  }

  const vipLabel = profile?.vip_type === 'pro' ? 'PRO 会员'
    : profile?.vip_type === 'vip' ? 'VIP 会员'
    : profile?.vip_type === 'admin' ? '管理员'
    : '免费用户';

  const remaining = profile?.vip_type !== 'free'
    ? '无限'
    : Math.max(0, 3 - (profile?.daily_count || 0));

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">个人中心</h1>

      <div className="mt-6 space-y-6">
        {/* User Card */}
        <div className="rounded-2xl border border-zinc-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-lg font-bold text-white">
              {(profile?.nickname || user.email || '?')[0].toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {profile?.nickname || '用户'}
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{user.email}</p>
              <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {vipLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Usage Card */}
        <div className="rounded-2xl border border-zinc-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">今日配额</h3>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{remaining}</span>
            <span className="text-sm text-zinc-400 dark:text-zinc-500">
              {typeof remaining === 'number' ? '次剩余（每日3次）' : '次'}
            </span>
          </div>
        </div>

        {/* Upgrade CTA */}
        {profile?.vip_type === 'free' && (
          <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 p-6 dark:from-indigo-950/50 dark:to-purple-950/50">
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">升级 PRO</h3>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              39元/月 · 无限分析 + 完整案例库 + 热门机会榜
            </p>
            <Link
              href="/pricing"
              className="mt-3 inline-flex items-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:from-indigo-500 hover:to-purple-500"
            >
              查看定价
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
