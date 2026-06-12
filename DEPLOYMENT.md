# SignalFlow — 部署指南

> 版本: v1.0 | 目标: 一键部署到 Vercel

---

## 目录

1. [快速开始（3分钟部署）](#1-快速开始3分钟部署)
2. [环境变量](#2-环境变量)
3. [Vercel 部署](#3-vercel-部署)
4. [Docker 部署](#4-docker-部署)
5. [CI/CD 流程](#5-cicd-流程)
6. [GitHub Actions 设置](#6-github-actions-设置)
7. [Supabase 生产配置](#7-supabase-生产配置)
8. [生产环境优化建议](#8-生产环境优化建议)
9. [监控与维护](#9-监控与维护)

---

## 1. 快速开始（3分钟部署）

### 前提条件

- GitHub 账号
- Vercel 账号（使用 GitHub 登录）
- DeepSeek API Key（[申请地址](https://platform.deepseek.com/)）
- Supabase 项目（可选，用于用户认证）

### 一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. 点击上方按钮
2. 导入 GitHub 仓库
3. 配置环境变量
4. 点击部署

### 手动部署

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 填入真实值

# 3. 本地构建测试
npm run build

# 4. 推送到 GitHub
git add .
git commit -m "Initial deploy"
git push origin main
```

Vercel 会自动检测到推送并触发部署。

---

## 2. 环境变量

### 完整变量列表

| 变量 | 必填 | 说明 | 示例 |
|------|------|------|------|
| `DEEPSEEK_API_KEY` | **是** | DeepSeek API 密钥 | `sk-xxxxxxxx` |
| `NEXT_PUBLIC_SUPABASE_URL` | 否 | Supabase 项目 URL | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 否 | Supabase 匿名密钥 | `eyJhbGciOiJ...` |

### Supabase 未配置时的行为

| 功能 | 行为 |
|------|------|
| 项目搜索 + AI 分析 | 完全可用（无限制） |
| 用户注册/登录 | 显示"认证服务未配置"提示 |
| 个人中心 | 显示配置指引 |
| 限流 | 放行所有请求（开发模式） |

---

## 3. Vercel 部署

### 推荐配置

```json
// vercel.json — 项目根目录自动读取
{
  "framework": "nextjs",
  "regions": ["hkg1", "sin1", "iad1"]
}
```

### 部署区域选择

| 区域 | 代码 | 延迟（中国） | 适用场景 |
|------|------|-------------|----------|
| 香港 | `hkg1` | ~30ms | 🌟 推荐（亚太用户） |
| 新加坡 | `sin1` | ~80ms | 备选 |
| 美东 | `iad1` | ~200ms | 全球覆盖 |

### Function 超时配置

SignalFlow 的 AI 分析需要较长的执行时间：

```bash
# Vercel Pro 及以上计划支持
# 在 Vercel Dashboard 中设置：
# Project Settings → Functions → Function Max Duration → 60s
```

### 域名绑定

```bash
# 在 Vercel Dashboard 中：
# Project → Settings → Domains → 添加自定义域名
```

---

## 4. Docker 部署

### 构建并运行

```bash
# 构建
export NEXT_PUBLIC_SUPABASE_URL=your-url
export NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
export DEEPSEEK_API_KEY=your-key

docker compose up -d

# 访问 http://localhost:3000
```

### 单容器运行

```bash
DOCKER_BUILD=1 npm run build

docker build -t signalflow .
docker run -p 3000:3000 \
  -e DEEPSEEK_API_KEY=sk-xxx \
  -e NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx \
  signalflow
```

### 镜像优化

| 策略 | 结果 |
|------|------|
| 多阶段构建 | 最终镜像 ~150MB |
| Alpine 基础镜像 | 比 Debian 小 200MB |
| standalone 输出 | 仅包含运行所需文件 |
| 非 root 用户 | 提高安全性 |

---

## 5. CI/CD 流程

```mermaid
flowchart LR
    A[Push to main] --> B[GitHub Actions]
    B --> C{Lint & Type Check}
    C --> D{Build Check}
    D --> E[Deploy to Vercel]
    E --> F[vercel.app 预览]
    F --> G{PR Merged?}
    G -->|Yes| H[Production]
    G -->|No| I[Preview URL]
```

### 分支策略

| 分支 | 用途 | 自动部署 |
|------|------|---------|
| `main` | 生产代码 | 自动部署到 production |
| `feature/*` | 功能开发 | PR 触发 preview 部署 |
| `fix/*` | 修复 | PR 触发 preview 部署 |

### 版本发布流程

1. 从 `main` 创建 `feature/xxx` 分支
2. 开发和本地测试
3. 提交 PR → 自动运行 CI
4. Code Review
5. Merge 到 `main` → 自动部署

---

## 6. GitHub Actions 设置

### 首次配置

1. 在 GitHub 仓库中设置 Secrets（Settings → Secrets and variables → Actions）：

| Secret | 说明 | 获取方式 |
|--------|------|----------|
| `VERCEL_TOKEN` | Vercel API Token | Vercel Dashboard → Settings → Tokens |
| `VERCEL_ORG_ID` | 团队 ID | `vercel pull` 命令输出 |
| `VERCEL_PROJECT_ID` | 项目 ID | `vercel pull` 命令输出 |
| `DEEPSEEK_API_KEY` | 构建时可选 | DeepSeek Platform |

### CI 运行内容

```yaml
# 每次 Push / PR 自动运行：
# 1. TypeScript 类型检查（tsc --noEmit）
# 2. ESLint 代码检查
# 3. Next.js 构建验证
# 4. 部署到 Vercel（仅 main 分支）
```

---

## 7. Supabase 生产配置

### 数据库迁移

```bash
# 方式1：Supabase Dashboard
# 打开 SQL Editor → 粘贴 supabase/migrations/*.sql 内容

# 方式2：Supabase CLI
npx supabase link --project-ref your-project-ref
npx supabase db push
```

### RLS 策略

迁移脚本中已包含完整的 RLS 策略。验证方法：

```sql
-- 在 Supabase Dashboard SQL Editor 中运行
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE tablename IN ('profiles', 'project', 'analysis', 'favorite', 'usage_log');
```

### 认证配置

```
Supabase Dashboard → Authentication → Settings
  ✅ Enable email confirmations （建议关闭，简化用户体验）
  ✅ Make email confirmations optional for new users
  
Site URL: https://your-domain.vercel.app
Redirect URLs:
  - https://your-domain.vercel.app/auth/callback
  - https://your-domain.vercel.app/**
```

---

## 8. 生产环境优化建议

### Next.js 优化（已配置）

| 优化项 | 状态 | 说明 |
|--------|------|------|
| `reactStrictMode` | ✅ 已启用 | 开发时捕获潜在问题 |
| `poweredByHeader` | ✅ 已禁用 | 安全加固 |
| 安全 Headers | ✅ 已配置 | X-Content-Type-Options, X-Frame-Options 等 |
| Static Assets 缓存 | ✅ 已配置 | `_next/static` 一年缓存 |
| Image 优化 | ✅ 已配置 | AVIF + WebP 格式 |
| Standalone 输出 | ✅ 已配置 | Docker 部署优化 |

### 性能优化建议

**1. 启用 ISR 增量静态生成**

如果案例库内容更新不频繁，可以为案例列表页启用 ISR：

```typescript
// src/app/cases/page.tsx
export const revalidate = 3600; // 每小时重新生成
```

**2. 添加缓存层**

AI 分析结果缓存已在应用层实现（analysis_hash 去重 + project.analysis_result 缓存）。后续可考虑：

- Vercel Edge Config（KV 存储）
- Supabase 查询结果缓存

**3. 图片优化**

使用 Next.js Image 组件 + 外部图片 CDN：

```typescript
// next.config.ts（已配置）
images: {
  formats: ['image/avif', 'image/webp'],
  remotePatterns: [
    { protocol: 'https', hostname: '**.supabase.co' },
  ],
}
```

**4. Bundle 分析**

```bash
# 分析包大小
npx next build
npx next analyze
```

### 安全加固（已配置）

- ✅ `X-Content-Type-Options: nosniff`
- ✅ `X-Frame-Options: DENY`
- ✅ `Referrer-Policy: strict-origin-when-cross-origin`
- ✅ `poweredByHeader` 已禁用
- ✅ Docker 非 root 用户运行

### 扩展建议

| 阶段 | 建议 | 预期效果 |
|------|------|----------|
| 月活 1K | 升级 Vercel Pro ($20/月) | 60s 函数超时，AI 分析不超时 |
| 月活 10K | 添加 Redis 缓存层 | 减少 API 调用，提速 10x |
| 月活 100K | 添加 CDN、数据库读写分离 | 支撑高并发 |

---

## 9. 监控与维护

### Vercel 内置监控

- **Analytics**: 访问统计、页面性能
- **Logs**: 函数日志、错误追踪
- **Speed Insights**: 核心 Web 指标
- **Edge Config**: 配置实时更新

### 关键指标监控

```bash
# 需要关注的指标
- DeepSeek API 调用量（成本控制）
- AI 分析失败率（>5% 需要关注）
- 平均分析耗时（>30s 需要优化）
- 用户留存率（次日留存 >20%）
- 付费转化率（>3%）
```

### Supabase 监控

```
Supabase Dashboard → Project → Reports
- Database 查询性能
- Auth 用户增长
- Storage 使用量
- API 调用统计
```

---

## 10. 部署检查清单

### 上线前

- [ ] DeepSeek API Key 已配置
- [ ] Supabase 项目已创建并运行迁移
- [ ] Supabase 认证配置已更新（URL + Redirect）
- [ ] 环境变量已在 Vercel Dashboard 中配置
- [ ] 自定义域名已绑定
- [ ] SSL 证书已生效
- [ ] 数据库 RLS 策略已验证
- [ ] 种子数据已导入
- [ ] CI/CD 已通过

### 上线后 24 小时

- [ ] 监控错误日志
- [ ] 检查 AI 分析成功率
- [ ] 确认 Supabase 连接正常
- [ ] 验证注册/登录流程
- [ ] 确认搜索引擎已收录
