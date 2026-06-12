import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker 部署需要 standalone 输出
  output: process.env.DOCKER_BUILD === '1' ? 'standalone' : undefined,

  // 严格模式
  reactStrictMode: true,

  // 禁用不必要的功能
  poweredByHeader: false,

  // 图片优化
  images: {
    formats: ['image/avif', 'image/webp'],
  },

  // HTTP headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
