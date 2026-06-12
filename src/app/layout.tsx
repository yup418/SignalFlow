import type { Metadata } from 'next';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Providers } from '@/app/providers';
import { SITE_NAME, SITE_DESCRIPTION } from '@/lib/utils/constants';
import { getUser } from '@/lib/supabase/server';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — ${SITE_DESCRIPTION}`,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    type: 'website',
    locale: 'zh_CN',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 获取当前用户（如果 Supabase 已配置）
  let userEmail: string | null = null;
  let userNickname: string | null = null;
  let userAvatar: string | null = null;

  try {
    const { data: { user } } = await getUser();
    if (user) {
      userEmail = user.email ?? null;
      userNickname = user.user_metadata?.full_name || user.email?.split('@')[0] || null;
      userAvatar = user.user_metadata?.avatar_url || null;
    }
  } catch {
    // Supabase 未配置或获取失败，以未登录状态渲染
  }

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Header
            userEmail={userEmail}
            userNickname={userNickname}
            userAvatar={userAvatar}
          />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
