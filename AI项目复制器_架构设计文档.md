# AI Project Cloner — 完整架构设计文档

> 版本：v1.0 | 基于开发说明书 | 2026-06-11

---

## 1. 完整项目目录结构

```
ai-project-cloner/
├── .env.local                        # 环境变量
├── .env.example                      # 环境变量模板
├── .eslintrc.json
├── .gitignore
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── components.json                   # shadcn/ui 配置文件
│
├── src/
│   ├── app/                          # Next.js 15 App Router
│   │   ├── layout.tsx                # 根布局（含 Supabase Auth Provider）
│   │   ├── page.tsx                  # 首页：搜索框 + 热门案例 + 最新案例
│   │   ├── providers.tsx             # 客户端 Provider 聚合
│   │   │
│   │   ├── (auth)/                   # 认证相关（路由组，不产生URL前缀）
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── auth/
│   │   │       └── callback/
│   │   │           └── route.ts      # Supabase Auth callback
│   │   │
│   │   ├── project/
│   │   │   └── [id]/
│   │   │       └── page.tsx          # 项目详情页（核心页面）
│   │   │
│   │   ├── cases/
│   │   │   └── page.tsx              # 案例库（分类浏览）
│   │   │
│   │   ├── profile/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx              # 个人中心首页
│   │   │   ├── history/
│   │   │   │   └── page.tsx          # 分析历史
│   │   │   └── favorites/
│   │   │       └── page.tsx          # 收藏项目
│   │   │
│   │   └── api/                      # Route Handlers（按需要）
│   │       └── webhook/
│   │           └── route.ts          # 预留：DeepSeek异步回调等
│   │
│   ├── components/                   # UI 组件
│   │   ├── ui/                       # shadcn/ui 自动生成
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── toast.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── header.tsx            # 全局导航栏
│   │   │   ├── footer.tsx            # 简单页脚
│   │   │   ├── mobile-nav.tsx        # 移动端导航
│   │   │   └── auth-guard.tsx        # 登录态守卫
│   │   │
│   │   ├── home/
│   │   │   ├── search-bar.tsx        # 主搜索框（核心入口）
│   │   │   ├── search-suggestions.tsx
│   │   │   ├── hot-case-list.tsx     # 热门案例列表
│   │   │   ├── latest-case-list.tsx  # 最新案例列表
│   │   │   └── empty-state.tsx       # 空状态占位
│   │   │
│   │   ├── project/
│   │   │   ├── project-overview.tsx  # 项目概览
│   │   │   ├── market-analysis.tsx   # 市场分析模块
│   │   │   ├── competition-card.tsx  # 竞争分析
│   │   │   ├── business-model.tsx    # 商业模式
│   │   │   ├── pricing-strategy.tsx  # 收费策略
│   │   │   ├── acquisition-plan.tsx  # 获客方案
│   │   │   ├── roadmap-timeline.tsx  # 执行路线图（时间线）
│   │   │   ├── risk-assessment.tsx   # 风险评估
│   │   │   ├── score-card.tsx        # 综合评分卡
│   │   │   └── analysis-loading.tsx  # 分析中加载状态
│   │   │
│   │   ├── cases/
│   │   │   ├── case-card.tsx         # 案例卡片
│   │   │   ├── case-filter-bar.tsx   # 分类过滤条
│   │   │   └── case-grid.tsx         # 案例网格
│   │   │
│   │   └── shared/
│   │       ├── loading-spinner.tsx
│   │       ├── error-fallback.tsx
│   │       ├── empty-placeholder.tsx
│   │       └── page-container.tsx    # 页面布局容器
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts             # 浏览器端 Supabase client
│   │   │   ├── server.ts             # 服务端 Supabase client
│   │   │   ├── admin.ts              # 管理端 Supabase client (service_role)
│   │   │   └── middleware.ts         # Supabase Auth middleware
│   │   │
│   │   ├── ai/
│   │   │   ├── deepseek.ts           # DeepSeek API 封装
│   │   │   ├── prompts.ts            # 全部 Prompt 模板
│   │   │   └── types.ts              # AI 返回类型定义
│   │   │
│   │   ├── actions/                  # Server Actions
│   │   │   ├── analyze.ts            # 核心：启动项目分析
│   │   │   ├── favorite.ts           # 收藏/取消收藏
│   │   │   ├── project.ts            # 项目CRUD
│   │   │   └── profile.ts            # 用户资料
│   │   │
│   │   └── utils/
│   │       ├── cn.ts                 # clsx + tailwind-merge
│   │       ├── rate-limit.ts         # 免费用户限流
│   │       ├── formatters.ts         # 格式化工具
│   │       └── constants.ts          # 常量定义
│   │
│   ├── hooks/                        # 自定义 Hooks
│   │   ├── use-user.ts               # 用户状态 Hook
│   │   ├── use-analysis.ts           # 分析状态 Hook
│   │   └── use-toast.ts             # 通知 Hook
│   │
│   └── types/
│       ├── project.ts                # 项目类型
│       ├── analysis.ts               # 分析结果类型
│       └── database.ts               # 数据库行类型
│
├── supabase/
│   ├── config.toml                   # Supabase 本地配置
│   └── migrations/
│       └── 00001_init.sql            # 初始迁移
│
└── public/
    ├── favicon.ico
    └── og-image.png                  # SEO 社交分享图
```

---

## 2. 模块划分

| 模块 | 子模块 | 说明 |
|------|--------|------|
| **首页模块** | 搜索入口、热门案例、最新案例、推荐案例 | 用户第一屏，快速上手 |
| **分析引擎模块** | Prompt编排、DeepSeek调用、状态轮询 | 核心价值，4个Prompt管道 |
| **项目详情模块** | 概览、市场分析、竞争分析、商业模式、收费策略、获客方案、路线图、风险评估、评分卡 | 9段式输出展示 |
| **案例库模块** | 分类筛选、案例卡片、浏览计数 | 浏览型页面，降低使用门槛 |
| **用户模块** | 注册/登录、个人中心、分析历史、收藏管理 | Supabase Auth 快速接入 |
| **会员模块** | 免费/会员/高级权益控制、限流 | 变现关键 |
| **支付模块** | （预留）微信支付接入 | MVP 阶段暂不实现 |

---

## 3. 页面结构

```
├── /                              # 首页
│   ├── 搜索框（核心C位）
│   ├── 热门案例榜单（3-5个）
│   ├── 最新案例列表（6-8个）
│   └── 推荐案例（懒加载）
│
├── /project/[id]                  # 项目详情页（核心价值页面）
│   ├── 项目标题 + 标签
│   ├── 项目简介（一句话概述）
│   ├── 市场分析卡片
│   ├── 竞争分析卡片
│   ├── 商业模式卡片
│   ├── 收费策略卡片
│   ├── 获客方案卡片
│   ├── 执行路线图（时间线组件）
│   ├── 风险评估卡片
│   └── 综合评分卡（雷达图 / 进度条）
│
├── /cases                         # 案例库
│   ├── 分类Tab栏 (AI工具/副业/内容创业/独立开发/电商)
│   └── 案例卡片列表
│
├── /login                         # 登录
│   └── 邮箱 + 密码 / OAuth
│
├── /register                      # 注册
│   └── 邮箱 + 密码 / OAuth
│
├── /profile                       # 个人中心
│   ├── 用户信息卡片
│   ├── 使用统计（今日分析次数）
│   ├── 会员状态 / 开通入口
│   ├── /profile/history           # 分析历史列表
│   └── /profile/favorites         # 收藏项目列表
```

页面层级（按MVP优先级）：

```
P0: 首页 + 项目详情页    → 核心闭环
P1: 案例库              → 降低使用门槛
P2: 登录/注册           → 用户体系
P3: 个人中心            → 留存 / 转化
P4: 会员中心            → 付费转化
```

---

## 4. API 设计

### 4.1 Server Actions（主要方式，优先使用）

| Action | 方法 | 输入 | 输出 | 说明 |
|--------|------|------|------|------|
| `analyzeProject` | Server Action | `{ name: string }` | `{ projectId, status }` | 触发AI分析，先创建project记录，再调用DeepSeek |
| `getAnalysisStatus` | Server Action | `{ projectId: string }` | `{ status, result?, error? }` | 轮询分析完成状态 |
| `toggleFavorite` | Server Action | `{ projectId: string }` | `{ favorited: boolean }` | 切换收藏 |
| `listMyHistory` | Server Action | `{ page, limit }` | `{ items, total }` | 分页查询用户分析历史 |
| `listMyFavorites` | Server Action | `{ page, limit }` | `{ items, total }` | 分页查询用户收藏 |
| `getUserProfile` | Server Action | - | `{ user, stats, membership }` | 获取用户信息 + 统计 |

### 4.2 Route Handlers（补充场景）

| 路由 | 方法 | 用途 |
|------|------|------|
| `GET /api/cases?category=&page=` | GET | 公开案例库API，支持分页分类（SSR降级用） |
| `POST /api/webhook/deepseek` | POST | 预留：DeepSeek 异步回调 |

**设计原则：**
- 优先使用 Server Actions，减少 Route Handler 心智负担
- 非敏感数据查询直接 Server Component + Supabase 查库
- 所有 AI 调用走 Server Action，避免 API Key 暴露

### 4.3 AI Prompt 管道设计

```
analyzeProject(name)
  │
  ├── Prompt 1: 项目分析
  │   ├── 输入: 项目名称
  │   ├── 输出: 项目介绍、市场需求、竞争分析
  │   └── 模型: deepseek-chat
  │
  ├── Prompt 2: 赚钱逻辑分析
  │   ├── 输入: Prompt1输出
  │   ├── 输出: 商业模式、收费策略、目标客户
  │   └── 模型: deepseek-chat
  │
  ├── Prompt 3: 执行路线图
  │   ├── 输入: Prompt1 + Prompt2 输出
  │   ├── 输出: 7天/30天/90天执行计划
  │   └── 模型: deepseek-chat
  │
  └── Prompt 4: 风险与评分
      ├── 输入: 以上全部输出
      ├── 输出: 风险评估、综合评分(百分制)
      └── 模型: deepseek-chat
```

**实现方式：** MVP阶段采用串行调用，每次等待上一个Prompt返回后拼接新Prompt。后续可改为一次性大Prompt调用以减少延迟。

---

## 5. 数据库 ER 图

```mermaid
erDiagram
    user ||--o{ analysis : "创建"
    user ||--o{ favorite : "收藏"
    user ||--o{ usage_log : "使用"
    project ||--o{ analysis : "被分析"
    project ||--o{ favorite : "被收藏"
    project ||--o{ usage_log : "被访问"

    user {
        uuid id PK
        text email UK
        text nickname
        text avatar_url
        text vip_type "free / member / premium"
        timestamptz vip_expire_at
        timestamptz created_at
        int daily_count "当日已用次数"
        date last_reset_at "次数重置日期"
    }

    project {
        uuid id PK
        text name "项目名称"
        text category "AI工具/副业/内容创业/..."
        text description "项目简介"
        text[] tags
        int view_count "浏览数"
        timestamptz created_at
    }

    analysis {
        uuid id PK
        uuid project_id FK
        uuid user_id FK
        text status "pending/processing/completed/failed"
        jsonb result "完整分析结果JSON"
        text error_msg
        int tokens_used
        timestamptz created_at
        timestamptz updated_at
    }

    favorite {
        uuid id PK
        uuid user_id FK
        uuid project_id FK
        timestamptz created_at
    }

    usage_log {
        uuid id PK
        uuid user_id FK
        uuid project_id FK
        text action "analyze/view"
        int tokens
        timestamptz created_at
    }
```

### 核心表说明

| 表名 | 行数预估（1个月） | 说明 |
|------|-------------------|------|
| `user` | 100-500 | 通过 Supabase Auth 自动同步，可补充业务字段 |
| `project` | 200-1000 | 每个项目只存一条，去重 |
| `analysis` | 300-3000 | 每个用户每次分析一条记录，包含完整JSON结果 |
| `favorite` | 200-2000 | 多对多关系，联合唯一 |
| `usage_log` | 500-5000 | 审计 & 计费用 |

### 索引策略

```sql
CREATE INDEX idx_analysis_user_id ON analysis(user_id);
CREATE INDEX idx_analysis_project_id ON analysis(project_id);
CREATE INDEX idx_analysis_status ON analysis(status);
CREATE INDEX idx_project_category ON project(category);
CREATE INDEX idx_project_created_at ON project(created_at DESC);
CREATE INDEX idx_favorite_user_id ON favorite(user_id);
CREATE INDEX idx_favorite_user_project ON favorite(user_id, project_id);
CREATE INDEX idx_usage_log_user_date ON usage_log(user_id, created_at DESC);
```

---

## 6. 开发顺序

### 总原则：先跑通核心链路，再补边缘功能

```
Day 1 — 项目初始化 + UI 骨架
├── npx create-next-app@latest (App Router + TS + Tailwind)
├── 安装配置 shadcn/ui (button, card, input, skeleton, badge, toast)
├── 配置 Supabase 项目 + 数据库迁移
├── 搭建页面路由骨架
├── 实现全局 Layout（Header + Footer + 响应式导航）
└── 确认本地 dev 环境畅通

Day 2 — DeepSeek 集成 + Prompt 调试
├── 封装 DeepSeek API 客户端
├── 编写 4 个 Prompt 模板（中文优化）
├── 实现串行调用 4 个 Prompt
├── 调试输出格式，稳定 JSON 解析
└── 实现 Server Action: analyzeProject

Day 3 — 核心分析流程打通
├── 实现搜索输入 → 触发的完整交互
├── 实现分析中的 Loading 状态展示
├── 实现分析结果写入 Supabase
├── 实现项目详情页渲染 9 大模块
└── 端到端测试

Day 4 — 案例库 + 搜索功能
├── 实现 project 表初始种子数据（10-15个热门项目）
├── 实现案例库分类过滤
├── 实现案例卡片组件
├── 实现 PostgreSQL Full Text Search
└── 首页展示热门/最新案例

Day 5 — 用户体系
├── 接入 Supabase Auth（邮箱 + Google OAuth）
├── 实现 auth-guard 组件
├── 实现个人中心页面
├── 实现分析历史列表
└── 实现收藏功能

Day 6 — 会员体系 + 限流
├── 实现免费用户每日 3 次限流
├── 实现会员状态检查
├── 会员开通页面 UI（暂不接支付）
├── 根据会员等级展示不同内容
└── 全流程回归测试

Day 7 — 部署上线
├── 推送代码至 GitHub
├── Vercel 连接仓库 + 部署
├── 配置 Supabase 生产环境
├── 配置 DeepSeek API Key 环境变量
├── 最终功能回归测试
└── 上线宣布
```

---

## 7. 风险分析

| 风险 | 概率 | 影响 | 应对方案 |
|------|------|------|----------|
| **DeepSeek API 延迟过高** | 中 | 高 | ① 设置30s超时降级 ② 准备 Gemini 备用模型 ③ UI做好Loading态 |
| **AI 输出格式不稳定** | 高 | 高 | ① Prompt 内指定 JSON Schema ② 增加正则 fallback 解析 ③ 核心字段设默认兜底值 |
| **AI 输出质量不足（幻觉）** | 中 | 中 | ① Prompt 中增加角色设定 + 示例输出 ② 4个Prompt分段校验 |
| **免费用户滥用 API** | 高 | 中 | ① 每日3次硬限流（后端+数据库双重校验）② 单次分析最长3分钟 |
| **Supabase 免费层超限** | 中 | 中 | ① 严格控制行数 ② 监控每月API调用量 |
| **Vercel Serverless 超时** | 中 | 高 | ① 改为异步：先创建analysis记录status=pending，后台处理，前端轮询 |

### 关于 Vercel Serverless 超时

DeepSeek 串行 4 个 Prompt 调用约需 20-60s，远超 Vercel Hobby (10s) 限制。

**MVP 方案：**
- 部署到 Vercel Pro 计划（函数超时 300s，$20/月）
- 如果预算有限，先展示 loading 状态，前端轮询等待

---

## 8. MVP 边界

### MVP 包含（一定要做）

| 特性 | 优先级 | 说明 |
|------|--------|------|
| 搜索输入 → AI 分析 → 展示 9 段输出 | P0 | 核心闭环 |
| DeepSeek 4-Prompt 管道 | P0 | 分步保证质量 |
| 项目详情页展示完整分析 | P0 | 关键交付物 |
| 免费用户每日 3 次限流 | P0 | 防止滥用 |
| 邮箱注册/登录 | P1 | 用户体系基础 |
| 首页热门/最新案例列表 | P1 | 降低新手门槛 |
| 案例库分类浏览 | P1 | 提升留存 |
| 分析历史 | P1 | 用户留存 |
| 收藏功能 | P2 | 用户留存 |
| 个人中心 | P2 | 会员转化入口 |

### MVP 不包含（明确不做）

| 特性 | 原因 |
|------|------|
| 微信支付接入 | 增加开发复杂度，MVP先人工收款或暂不收费 |
| 网站分析 / GA 统计 | MVP先关注留存和付费率核心指标 |
| SEO 优化 | 初期靠内容引流 |
| 暗黑模式 | 多一套维护成本，收益有限 |
| i18n 国际化 | 目标用户明确为中文用户 |
| 后台管理系统 | 1人开发，直接操作数据库 |
| 流式输出（Streaming） | Vercel Serverless 流式复杂，先做loading态 |
| 图片生成 / 图表可视化 | 纯文本卡片展示，MVP后再迭代 |
| OAuth 第三方登录（除Google） | 后续再加 |
| 缓存层 / Redis | 用户量上来后再考虑 |

### MVP 核心指标（30天目标）

| 指标 | 目标 |
|------|------|
| 注册用户 | ≥ 200 |
| 日活用户 | ≥ 30 |
| 日均分析次数 | ≥ 50 |
| 付费转化率 | ≥ 3% |
| 案例浏览量 | ≥ 1000 |
| UTC（用户获取成本） | 0元（纯内容引流） |
