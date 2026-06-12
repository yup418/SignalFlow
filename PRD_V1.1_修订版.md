# SignalFlow — PRD V1.1 修订版

> 基于 V1.0 架构评审意见修订 | 2026-06-11
> 修订范围：项目名统一 / 缓存机制 / 案例来源 / 会员体系重构 / Opportunity Feed

---

## Change Log

| 版本 | 日期 | 修订人 | 变更内容 |
|------|------|--------|----------|
| V1.0 | 2026-06-11 | Cursor | 初始架构设计 |
| V1.1 | 2026-06-11 | Cursor | 根据评审意见修订 5 项核心设计 |

---

## 修订一：项目名统一

### 变更

| 旧 | 新 |
|---|---|
| AI Project Cloner | SignalFlow |
| ai-project-cloner | signalflow |
| AI项目复制器 | SignalFlow（产品中文名保留为辅助说明） |
| (无副标题) | Discover Profitable Opportunities Faster |

### 影响范围

- Git 仓库名 → `signalflow`
- package.json `name` → `signalflow`
- Next.js 项目目录 → `signalflow/`
- 全局 `<title>` / meta / og 标签
- Supabase 项目名 → `signalflow_db`
- 数据库 schema public 即可，无需额外命名空间
- 域名候选：signalflow.ai / getsignalflow.com

### 产品定位修正

```
旧：帮助用户分析一个赚钱项目，并自动生成完整的赚钱路线图

新：发现赚钱机会，更快一步

Discover Profitable Opportunities Faster
```

---

## 修订二：分析结果缓存机制（P0 · 必须）

### 问题

100 个人搜索同一个项目名，调用 100 次 DeepSeek API → 成本爆炸。

### 方案：扩展 project 表，新增缓存字段

```sql
-- 在 project 表增加缓存字段
ALTER TABLE project ADD COLUMN analysis_result  JSONB;       -- 完整分析结果
ALTER TABLE project ADD COLUMN analysis_hash   TEXT;         -- 项目名 + 参数的 hash，用于判重
ALTER TABLE project ADD COLUMN last_analyzed_at TIMESTAMPTZ; -- 最近一次分析时间

-- 新建索引
CREATE INDEX idx_project_analysis_hash ON project(analysis_hash);
```

### 新流程

```text
用户输入 "AI简历优化"

     │
     ▼
┌─────────────────────────────┐
│ 规范化处理项目名             │
│ 生成 analysis_hash           │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│  project 表查 analysis_hash  │
└──────────┬──────────────────┘
           │
     ┌─────┴─────┐
     │           │
   有结果       无结果
     │           │
     ▼           ▼
┌──────────┐ ┌──────────────────┐
│ 直接返回  │ │ 触发 AI 分析      │
│ 缓存结果   │ │ 写入 analysis 表  │
│ 0 成本    │ │ 同时回写          │
│          │ │ project.analysis_  │
│          │ │ result            │
└──────────┘ └──────────────────┘
```

### 缓存失效策略

| 条件 | 行为 |
|------|------|
| 缓存存在且 < 7 天 | 直接返回 |
| 缓存存在且 > 7 天 | 后台触发异步刷新，前台仍返回旧缓存 |
| 手动刷新（分析师操作） | 立即重新分析并更新 |
| 用户明确要求"重新分析" | 无视缓存，重新调用 AI |

---

## 修订三：案例来源追踪

### 问题

原有 `project` 表缺少来源信息，案例库会很快枯竭，无法追查案例如从何处来。

### 方案：扩展 project 表，新增来源字段

```sql
ALTER TABLE project ADD COLUMN source_url       TEXT;     -- 原文链接
ALTER TABLE project ADD COLUMN source_platform  TEXT;     -- 小红书 / Reddit / Product Hunt / 即刻 / 知乎 / ...
ALTER TABLE project ADD COLUMN source_author    TEXT;     -- 原作者/账号
ALTER TABLE project ADD COLUMN source_publish_at TIMESTAMPTZ; -- 原文发布时间
ALTER TABLE project ADD COLUMN added_by         UUID REFERENCES user(id); -- 谁提交的
```

### 案例入口

- **运营侧**：运营人员手动录入（初期用 Supabase Table Editor 直接加）
- **用户侧**：首页增加"推荐项目"入口，用户提交项目链接 → 后台审核后入库
- **抓取侧**：（非 MVP）后期爬虫/API 从上述平台抓取热门讨论

### 案例补充机制 MVP

```
第一周：
  手动录入 10-15 个热门赚钱项目作为种子数据
  来源可以是：小红书爆文 / 即刻热门 / 日常观察

前30天目标：
  累计 50+ 案例
  每个案例标注来源平台
```

---

## 修订四：会员体系重构

### 核心转变

```
旧：按分析次数收费（工具思维）
    "免费3次/天 → 会员无限分析"

新：按赚钱价值收费（机会思维）
    "免费体验 → PRO获取机会流 → VIP深度陪跑"
```

### 新会员体系

| 等级 | 价格 | 核心权益 | 限流规则 |
|------|------|----------|----------|
| **Free** | 免费 | 每日 3 次分析、基础案例浏览 | 每日 3 次，过期不累计 |
| **PRO** | 39 元/月 | 无限分析 + **赚钱案例库** + **热门机会榜** + **趋势预测** | 无限制 |
| **VIP** | 99 元/月 | PRO 全部 + **项目陪跑指南** + **专属机会周报** + **每周精选赛道推荐** | 无限制 |

### 为什么这样改

```
"用户不买分析次数，用户买的是赚钱机会"

免费用户看到 Opportunity Feed 上的热门项目
→ 被吸引
→ 想查看更多
→ 发现需要 PRO
→ 付费转化
```

### 转化漏斗

```text
首页访问 (100%)

  │
  ▼
看到 Opportunity Feed (80%)

  │
  ▼
点击查看项目详情 (40%)
    │
    ├─ 免费用户：每日3次
    └─ PRO/VIP：不限次

  │
  ▼
查看完整案例库 (20%)
    │
    └─ 需要 PRO → 付费转化
```

---

## 修订五：Opportunity Feed（今日机会流）

### 这是 SignalFlow 真正的核心价值

```
旧首页：

  ┌─┐
  │ 搜索框                               │
  ├───────────────────────────────────────┤
  │ 热门案例                             │
  │ 最新案例                             │
  └───────────────────────────────────────┘

新首页：

  ┌─┐
  │ Today's Opportunities                │
  │                                     │
  │ AI简历优化  🔥 92   ⚔️ 34  ⭐ 89   │
  │ AI儿童绘本  🔥 87   ⚔️ 21  ⭐ 93   │
  │ AI面试陪练  🔥 81   ⚔️ 17  ⭐ 96   │
  │ AI宠物写真  🔥 78   ⚔️ 45  ⭐ 72   │
  │                                     │
  │ 查看更多 →                          │
  │                                     │
  ├───────────────────────────────────────┤
  │ 搜索框                               │
  │ 输入项目名称 ···                      │
  ├───────────────────────────────────────┤
  │ 案例库 / 分类浏览                     │
  └───────────────────────────────────────┘
```

### 数据字段

每个 Opportunity 卡片包含：

| 字段 | 示例 | 说明 |
|------|------|------|
| 项目名称 | AI简历优化 | |
| 热度分 | 92 | 市场需求强度，0-100 |
| 竞争分 | 34 | 市场拥挤程度，越低越好 |
| 推荐指数 | 89 | 综合评分，加权计算 |
| 标签 | 🔥 热门 / 🆕 新趋势 / 📈 上升中 | 状态标签 |
| 一句话理由 | "AI+招聘是2026年最确定的赛道之一" | 吸引点击 |

### 机会流的生成策略

| 策略 | 说明 |
|------|------|
| **AI 生成** | 每周用 DeepSeek 批量生成 10-20 个机会项目，写入 project 表 |
| **运营录入** | 运营发现的好项目，手动录入 |
| **用户提交** | 用户提交项目，审核后加入 |
| **热度排序** | 根据最近 7 天分析次数 × 收藏数 × 浏览数加权排序 |

### 为什么这个改动最关键

```
旧产品：
  用户打开 → 不知道搜什么 → 空搜索框 → 迷茫 → 离开

新产品：
  用户打开 → 看到10个赚钱机会 → 点击查看 → 被吸引 → 继续探索 → 付费转化
```

首页从「搜索工具」变成「机会发现引擎」。

---

## 数据库设计变更总表

### 新增/变更字段

#### project 表（变更最多）

```sql
-- 新增缓存字段
analysis_result    JSONB             -- 完整分析结果缓存
analysis_hash      TEXT              -- 项目名 hash，唯一键辅助
last_analyzed_at   TIMESTAMPTZ       -- 缓存时间

-- 新增来源字段
source_url         TEXT              -- 原文链接
source_platform    TEXT              -- 来源平台
source_author      TEXT              -- 原作者
source_publish_at  TIMESTAMPTZ       -- 原文发布时间
added_by           UUID REFERENCES user(id) -- 谁提交的
```

#### 新增索引

```sql
CREATE INDEX idx_project_analysis_hash ON project(analysis_hash);
CREATE INDEX idx_project_heat ON project((analysis_result->>'score')::int DESC);
CREATE INDEX idx_project_platform ON project(source_platform);
CREATE INDEX idx_project_added_by ON project(added_by);
```

### 完整 ER 图（V1.1）

```mermaid
erDiagram
    user ||--o{ analysis : "创建"
    user ||--o{ favorite : "收藏"
    user ||--o{ usage_log : "使用"
    user ||--o{ project : "提交案例"
    project ||--o{ analysis : "被分析"
    project ||--o{ favorite : "被收藏"
    project ||--o{ usage_log : "被访问"

    user {
        uuid id PK
        text email UK
        text nickname
        text avatar_url
        text vip_type "free / pro / vip"
        timestamptz vip_expire_at
        timestamptz created_at
        int daily_count
        date last_reset_at
    }

    project {
        uuid id PK
        text name
        text category
        text description
        text[] tags
        int view_count
        jsonb analysis_result "NEW: 缓存分析结果"
        text analysis_hash "NEW: 缓存hash"
        timestamptz last_analyzed_at "NEW: 缓存时间"
        text source_url "NEW: 案例来源"
        text source_platform "NEW: 来源平台"
        text source_author "NEW: 原作者"
        timestamptz source_publish_at "NEW: 原文发布时间"
        uuid added_by FK "NEW: 提交者"
        timestamptz created_at
    }

    analysis {
        uuid id PK
        uuid project_id FK
        uuid user_id FK
        text status
        jsonb result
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
        text action
        int tokens
        timestamptz created_at
    }
```

### 表字段变化一览

| 表 | V1.0 字段数 | V1.1 字段数 | 新增字段 |
|----|------------|------------|----------|
| user | 8 | 8 | (无变化) |
| project | 6 | **14** | analysis_result, analysis_hash, last_analyzed_at, source_url, source_platform, source_author, source_publish_at, added_by |
| analysis | 7 | 7 | (无变化) |
| favorite | 3 | 3 | (无变化) |
| usage_log | 5 | 5 | (无变化) |

---

## 修订后项目目录

```
signalflow/                      # ← 统一更名
├── .env.local
├── ...配置文件
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx             # ← 首页重构：Opportunity Feed 优先
│   │   │
│   │   ├── (auth)/
│   │   ├── project/[id]/
│   │   ├── opportunities/       # ← 新增：完整机会列表页
│   │   ├── cases/
│   │   └── profile/
│   │
│   ├── components/
│   │   ├── home/
│   │   │   ├── opportunity-feed.tsx    # ← 新增：今日机会流组件
│   │   │   ├── opportunity-card.tsx    # ← 新增：单个机会卡片
│   │   │   ├── search-bar.tsx
│   │   │   └── hot-cases.tsx
│   │   ├── project/             # ← 分析结果各段展示组件 (不变)
│   │   └── ...
│   │
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── deepseek.ts
│   │   │   └── prompts.ts
│   │   ├── actions/
│   │   │   ├── analyze.ts       # ← 重写：先查缓存再决定是否调AI
│   │   │   ├── opportunity.ts   # ← 新增：机会流数据源
│   │   │   └── ...
│   │   └── ...
│   │
│   └── types/
│       └── ...
│
├── supabase/
│   └── migrations/
│       └── 00001_init.sql       # ← 根据V1.1重写DDL
│
└── ...
```

---

## 修订后开发顺序（调整版）

```
Day 1 — 项目初始化 + UI 骨架（不变，但项目名改为 signalflow）
Day 2 — DeepSeek 集成 + Prompt + 缓存逻辑（重点：先查缓存再调AI）
Day 3 — 核心分析流程 + 详情页（缓存命中直接返回，不调AI）
Day 4 — Opportunity Feed + 案例库（首页重构成机会流优先）
Day 5 — 用户体系 + 收藏（不变）
Day 6 — 会员体系 + 限流（按新会员体系：Free/PRO/VIP）
Day 7 — 部署上线
```

---

## 修订后 MVP 边界

### MVP 包含（V1.1）

| 特性 | 优先级 | 备注 |
|------|--------|------|
| Opportunity Feed 首页 | **P0** | 核心差异化 |
| 搜索 + 缓存分析 | **P0** | 先查缓存，无缓存才调 AI |
| 9 段式项目详情页 | **P0** | |
| 免费每日 3 次 | **P0** | |
| 案例库（含来源追踪） | **P1** | 种子数据手动录入 |
| PRO 会员（案例库+机会榜） | **P1** | 39元/月 |
| 邮箱注册/登录 | P1 | |
| 分析历史 | P1 | |
| 收藏功能 | P2 | |
| VIP 会员（陪跑+周报） | **P2** | 99元/月，内容先行 |
| 个人中心 | P2 | |

### MVP 不包含

| 特性 | 原因 |
|------|------|
| 微信支付 | 先人工收款或Ping++ |
| 暗黑模式 / i18n / 后台管理 / 流式输出 / 缓存层 / OAuth 第三方 | 同 V1.0 |
| 自动爬虫抓取案例 | 非 MVP，先手动录入 |
| 趋势预测模型 | 后续迭代 |

---

## 总结：5 项修订的影响

| # | 修订项 | 影响面 | 工作量 | 优先级 |
|---|--------|--------|--------|--------|
| 1 | 项目名统一 | 全局查找替换 | 小 | P0 |
| 2 | 分析缓存 | project 表 + analyze action 重写 | 中 | **P0** |
| 3 | 案例来源 | project 表新增字段 | 小 | P1 |
| 4 | 会员体系重构 | 权益逻辑 + 前端展示 | 中 | **P0** |
| 5 | Opportunity Feed | 首页重构 + 新组件 + 新 action | 大 | **P0** |

> **下一步建议：** 可以用这份修订版 PRD 生成数据库 DDL，然后进入开发阶段。
