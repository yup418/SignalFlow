# SignalFlow

> 发现赚钱机会，更快一步  
> *Discover Profitable Opportunities Faster*

SignalFlow 是一个 AI 驱动的赚钱项目分析平台。输入一个项目名称，AI 即刻分析市场需求、竞争格局、商业模式，并生成完整的赚钱路线图。

---

## 产品定位

**目标用户**：想通过 AI 赚钱的人、副业人群、独立开发者、内容创业者、小红书创业者

**解决的问题**：
- 不知道什么项目能赚钱
- 知道项目但不知道如何开始
- 想快速验证一个想法是否可行
- 需要可执行的路线图而不是泛泛而谈

**一句话**：帮用户把一个赚钱想法，变成完整的可执行方案。

---

## 功能

### 核心功能

| 功能 | 说明 |
|------|------|
| **AI 项目分析** | 输入项目名，8-Prompt 管道生成 9 段式分析报告 |
| **热门机会流** | 首页展示综合评分最高的赚钱机会 |
| **案例库** | 浏览经过验证的赚钱案例（Markdown 文章 + 结构化分析） |
| **项目评分卡** | 5 维度评分（需求/竞争/成本/回本/门槛）+ 综合评分 |
| **执行路线图** | 第 1 天 → 第 7 天 → 第 30 天 → 第 90 天，可执行的行动方案 |
| **搜索缓存** | 相同项目名只调一次 AI，命中缓存零成本返回 |

### 平台功能

- 响应式设计（移动端 / 桌面端）
- 邮箱注册登录（Supabase Auth）
- 免费用户每日 3 次分析
- 多分类案例筛选
- Markdown 渲染 + 代码高亮
- 一键导出 PDF（浏览器打印）
- Open Graph / SEO

### 会员体系

| 等级 | 价格 | 核心权益 |
|------|------|----------|
| Free | 免费 | 每日 3 次分析、基础案例浏览 |
| PRO | 39 元/月 | 无限分析 + 完整案例库 + 热门机会榜 |
| VIP | 99 元/月 | PRO 全部 + 项目陪跑指南 + 专属机会周报 |

---

## 技术栈

| 层 | 技术 | 说明 |
|---|------|------|
| **框架** | Next.js 16 | App Router, Server Actions, RSC |
| **语言** | TypeScript | 全栈类型安全 |
| **样式** | Tailwind CSS v4 | 原子化 CSS，shadcn/ui 组件 |
| **UI 组件** | shadcn/ui (base-ui) | 现代化 UI 组件库 |
| **数据库** | Supabase PostgreSQL | 含 Row Level Security |
| **认证** | Supabase Auth | 邮箱密码 + OAuth 支持 |
| **AI** | DeepSeek API | 8-Prompt 串行分析管道 |
| **部署** | Vercel | Serverless + Edge Functions |

### 架构特点

- **AI First** — 核心价值来自 AI 分析引擎，而不是传统的 CRUD
- **禁止过度设计** — 无微服务、无 DDD、无 K8s、无消息队列
- **MVP 优先** — 7 天可上线，30 天获取第一个付费用户
- **缓存优先** — 先查缓存再调 AI，成本控制是 P0

---

## 快速开始

### 前提条件

- Node.js 20+
- npm 10+
- DeepSeek API Key（[免费申请](https://platform.deepseek.com/)）
- Supabase 项目（可选，不配置时使用开发模式）

### 安装

```bash
# 克隆项目
git clone https://github.com/your-username/signalflow.git
cd signalflow

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 填入 DeepSeek API Key
```

### 开发

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

### 构建

```bash
npm run build
npm start
```

---

## 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # 登录 / 注册页（路由组）
│   ├── analysis/[id]/      # AI 分析报告页
│   ├── cases/              # 案例库列表 + 详情
│   └── profile/            # 个人中心
│
├── components/
│   ├── ui/                 # shadcn/ui 组件
│   ├── layout/             # Header, Footer
│   ├── home/               # 首页组件（搜索栏、机会流）
│   ├── analysis/           # 分析报告组件（8 个 Section）
│   └── cases/              # 案例库组件（卡片、筛选）
│
├── lib/
│   ├── ai/                 # AI 分析引擎
│   │   ├── prompts.ts      # 8-Prompt 模板
│   │   ├── client.ts       # DeepSeek API 客户端
│   │   └── service.ts      # 分析编排服务
│   ├── actions/            # Server Actions
│   │   ├── analyze.ts      # 分析触发 + 缓存
│   │   ├── auth.ts         # 登录/注册
│   │   ├── rate-limit.ts   # 配额检查
│   │   ├── like.ts         # 点赞
│   │   └── view.ts         # 浏览计数
│   ├── data/               # 种子数据
│   └── supabase/           # Supabase 客户端
│
├── middleware.ts           # 路由中间件（鉴权保护）
└── types/                  # TypeScript 类型定义

supabase/migrations/        # 数据库迁移（3 个版本）
  ├── 00001_full_schema.sql # 表结构 + RLS + 种子数据
  ├── 00002_rbac.sql        # RBAC 扩展
  └── 00003_cases.sql       # 案例库扩展
```

---

## AI 分析引擎

### 8-Prompt 管道

```
Step 1: 项目介绍分析 ──┐
Step 2: 市场需求分析 ──┤
Step 3: 竞争分析     ──┤
Step 4: 商业模式分析 ──┤  ← 上下文全量积累
Step 5: 定价与获客   ──┤    后一步看前一步输出
Step 6: 执行路线图   ──┤
Step 7: 风险评估     ──┤
Step 8: 综合评分     ──┘
```

### 设计原则

- **Response Format: json_object** — 强制 AI 输出合法 JSON
- **禁止 Markdown / 自然语言漂移** — system prompt 明确约束
- **三级 JSON 提取** — 直接解析 → 代码块提取 → 大括号提取
- **容错兜底** — 非关键步骤失败时跳过，用默认值填充

### 成本控制

- **缓存优先** — 先查 `project.analysis_hash`，命中直接返回
- **开发模式** — 5 个种子项目命中缓存，不调 API
- **Token 统计** — `AILogger` 记录每步 token 消耗，可审计

---

## 数据库

### 表结构

| 表 | 用途 | RLS |
|----|------|-----|
| `profiles` | 用户资料（扩展 auth.users） | 用户只读自己 |
| `project` | 项目/案例（含缓存+来源） | 公开可读 |
| `analysis` | AI 分析日志 | 用户只看自己 |
| `favorite` | 收藏 | 用户管理自己 |
| `usage_log` | 审计日志 | 服务端写入 |
| `vip_order` | 会员订单 | 用户只看自己 |
| `system_config` | 运行时配置 | 公开配置可读 |

### 迁移

```bash
# 在 Supabase Dashboard SQL Editor 中按顺序执行：
supabase/migrations/00001_full_schema.sql
supabase/migrations/00002_rbac.sql
supabase/migrations/00003_cases.sql
```

---

## 部署

### Vercel（推荐）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. 导入 GitHub 仓库
2. 配置环境变量
3. 点击部署

### Docker

```bash
docker compose up -d
# 访问 http://localhost:3000
```

详细部署说明请参考 [DEPLOYMENT.md](/Users/yup/code/ai_project/SignalFlow/DEPLOYMENT.md)。

---

## 环境变量

| 变量 | 必填 | 说明 |
|------|------|------|
| `DEEPSEEK_API_KEY` | 是 | DeepSeek API 密钥 |
| `NEXT_PUBLIC_SUPABASE_URL` | 否 | Supabase 项目 URL（不配置时使用开发模式） |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 否 | Supabase 匿名密钥 |

---

## 开发路线

### MVP（已完成）

- [x] 首页（搜索 + 机会流 + 项目卡片）
- [x] AI 分析报告页（8 段式）
- [x] 案例库（列表 + 筛选 + 详情）
- [x] 用户认证（登录 / 注册）
- [x] 会员限流（免费 3 次/天）
- [x] 个人中心
- [x] AI 分析引擎（8-Prompt 管道）
- [x] Docker + Vercel 部署配置
- [x] CI/CD

### V2 规划

- [ ] 微信支付接入
- [ ] 机会流趋势预测
- [ ] 用户提交案例
- [ ] 后台管理面板
- [ ] OAuth 第三方登录（微信 / Google）

---

## 许可证

MIT

---

## 致谢

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Supabase](https://supabase.com/)
- [DeepSeek](https://deepseek.com/)
- [Vercel](https://vercel.com/)
