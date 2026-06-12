import type { Project } from '@/types/project';

const SEED_PROJECTS: Project[] = [
  {
    id: '1',
    name: 'AI简历优化',
    category: 'AI工具',
    description: '利用AI帮助求职者优化简历、模拟面试、匹配岗位，提升面试通过率',
    tags: ['AI', '招聘', '求职', 'SaaS'],
    view_count: 1280,
    likes_count: 86,
    source_platform: '小红书',
    is_featured: true,
    score_overall: '89',
    created_at: '2026-06-10T08:00:00Z',
    content_markdown: `## 项目简介

**AI简历优化** 是一个帮助求职者用AI优化简历、模拟面试的在线工具。用户上传简历后，AI自动诊断问题、优化内容、匹配岗位要求。

### 为什么能赚钱？

1. **巨大需求**：2026年中国求职者超2亿，每个人都需要好简历
2. **高付费意愿**：为找到好工作，用户愿意付费（客单价19-49元）
3. **零边际成本**：AI优化一份简历的成本不到0.1元，毛利率99%+
4. **自传播**：用户拿到好的优化结果会主动分享

## 目标客户

| 人群 | 特征 | 痛点 |
|------|------|------|
| 应届毕业生 | 没有工作经验，不会写简历 | 简历石沉大海 |
| 社招跳槽者 | 有经验但不懂包装 | 不会写亮点 |
| 海归求职者 | 中英文简历都需要 | 不懂中文简历规范 |

## 如何开始

### 工具准备

- DeepSeek API（或其他AI API）
- 一个简单的Web页面（可用Next.js快速搭建）
- 简历模板库（从网上下载50份优秀简历作为参考）

### 第一步

准备好AI简历诊断功能：用户上传简历 → AI分析 → 给出优化建议。先免费，让用户体验价值。
`,
    analysis_result: null,
  },
  {
    id: '2',
    name: 'AI儿童绘本',
    category: 'AI工具',
    description: '用AI生成儿童绘本故事和插图，通过电商/电子书/打印销售，低成本高毛利',
    tags: ['AI', '儿童', '内容创作', '电商'],
    view_count: 960,
    likes_count: 64,
    source_platform: '即刻',
    is_featured: true,
    score_overall: '86',
    created_at: '2026-06-09T10:00:00Z',
    content_markdown: `## 项目简介

AI儿童绘本是一个低成本高毛利的细分市场。用AI生成故事脚本和插画，大幅降低传统绘本的制作成本。

### 为什么能赚钱？

- 传统绘本制作成本：插画师5000-20000元/本
- AI绘本制作成本：0.1元/本（API费用）
- 定价：9.9-49元/本
- 毛利率：99%+

## 市场数据

中国0-6岁儿童超1亿，绘本市场规模超300亿，年增长率15%。宝妈群体在育儿上的消费意愿极强。

## 4种变现方式

1. **电商销售**：在淘宝/拼多多卖实体绘本（找打印店代发）
2. **电子书**：在微信读书/亚马逊上架
3. **定制服务**：帮宝妈定制以自己孩子为主角的绘本
4. **幼儿园渠道**：批量销售给幼儿园
`,
    analysis_result: null,
  },
  {
    id: '3',
    name: 'AI宠物写真',
    category: 'AI工具',
    description: '用AI生成宠物艺术写真，通过小红书引流 + 私域成交，单人月入5000+',
    tags: ['AI', '宠物', '电商', '小红书'],
    view_count: 2100,
    likes_count: 142,
    source_platform: '小红书',
    is_featured: true,
    score_overall: '78',
    created_at: '2026-06-08T14:00:00Z',
    content_markdown: `## 项目简介

用AI把宠物照片变成各种艺术风格的写真——古风、油画、赛博朋克、漫画风格……宠物主爱不释手，愿意付费。

### 为什么能赚钱？

宠物经济持续增长，中国宠物消费市场超3000亿。AI写真成本趋近于零（0.1元/张），售价19.9-39.9元。

## 操作流程

1. **生成样片**：用自己的宠物生成5-10张不同风格的写真
2. **小红书发帖**：发笔记展示前后对比，标题格式："AI把我家猫变成了……"
3. **引流私域**：评论区互动 → 引导私信 → 微信成交
4. **裂变**：客户收到后晒图 → 免费二次传播

## 进阶玩法

- 和宠物店合作：帮客户生成写真，分成
- 节日营销：春节古风、圣诞主题
- 会员制：月卡49元，每月生成30张
`,
    analysis_result: null,
  },
  {
    id: '4',
    name: 'AI图文带货',
    category: '内容创业',
    description: '用AI生成产品种草图文，在抖音/小红书挂车带货赚佣金，适合新手起步',
    tags: ['AI', '带货', '内容创业'],
    view_count: 3450,
    likes_count: 218,
    source_platform: '抖音',
    is_featured: true,
    score_overall: '91',
    created_at: '2026-06-07T09:30:00Z',
    content_markdown: `## 项目简介

用AI批量生成带货图文内容，在抖音/小红书挂车卖货赚佣金。不需要自己的产品，不需要发货，只需要内容创作。

### 为什么能赚钱？

- 抖音图文带货日均曝光超百亿
- 平台大力扶持图文内容
- AI单人可以日产出50+条高质量图文
- 佣金10%-50%，选品好单条内容可赚几百

## 选品策略

### 新手推荐品类

1. **家居好物**：高佣金（20-40%），图文好展示
2. **茶具/餐具**：高客单价，视觉效果好
3. **书籍**：佣金虽低但转化率高
4. **母婴用品**：精准人群，复购率高

## 操作流程

1. **选品**：在精选联盟找高佣商品
2. **素材采集**：卖家提供的产品图 + 买家秀
3. **AI生成文案**：用AI写种草文案
4. **AI生成主图**：用AI做封面图
5. **发布**：每天10-20条，测试哪条爆
`,
    analysis_result: null,
  },
  {
    id: '5',
    name: 'Cursor代开发',
    category: '独立开发',
    description: '用Cursor/AI工具接外包开发项目，提效5-10倍，单人月入2万+',
    tags: ['AI', '开发', '外包', '独立开发'],
    view_count: 1870,
    likes_count: 95,
    source_platform: '即刻',
    is_featured: true,
    score_overall: '84',
    created_at: '2026-06-06T16:00:00Z',
    content_markdown: `## 项目简介

用Cursor等AI编程工具接外包开发项目。以前2周完成的项目，现在3天搞定。效率提升5-10倍，成本大幅下降。

### 为什么能赚钱？

- 传统外包：报价高、沟通成本高、开发周期长
- AI辅助：报价更低、交付更快、利润更高

## 技能要求

- 基本的编程思维（不需要精通某一语言）
- 会用Cursor/Claude/GPT等AI工具
- 能理解客户需求并转化为技术方案

## 常见项目类型

1. **小程序**：5000-20000元/个，3-7天
2. **Web应用**：20000-50000元/个，7-14天
3. **自动化脚本**：1000-5000元/个，1-2天
4. **API对接**：3000-10000元/个，2-5天

## 获客渠道

1. **V2EX**：发布开发案例帖，展示AI辅助能力
2. **即刻**：加入开发者圈，展示作品
3. **朋友圈**：老客户推荐
4. **闲鱼**：低价引流 → 高价转化
`,
    analysis_result: null,
  },
  {
    id: '6',
    name: 'AI小红书起号',
    category: '内容创业',
    description: '用AI生成小红书笔记内容、选题规划、封面设计，批量起号运营',
    tags: ['AI', '小红书', '内容创业'],
    view_count: 5600,
    likes_count: 312,
    source_platform: '运营录入',
    is_featured: true,
    score_overall: '88',
    created_at: '2026-06-05T11:00:00Z',
    content_markdown: `## 项目简介

用AI辅助小红书账号从0到1起号。AI负责选题、写文案、做封面，你只需要发布和维护。

### 为什么能赚钱？

小红书是当前最适合个人创业的平台：
- 流量分配相对公平（不只看粉丝数）
- 用户消费意愿强（种草心智）
- AI可以大幅降低内容生产成本

## 起号流程

1. **定位**：让AI帮你分析10个同领域爆款账号
2. **选题**：AI从评论区提取用户最关心的问题
3. **写文案**：AI批量生成笔记初稿
4. **做封面**：AI生成3:4比例的封面图
5. **发布**：每天2-3篇，坚持30天
`,
    analysis_result: null,
  },
  {
    id: '7',
    name: 'AI数字人直播',
    category: 'AI工具',
    description: '用AI数字人24小时直播带货，降低真人主播成本',
    tags: ['AI', '数字人', '直播', '电商'],
    view_count: 3200,
    likes_count: 55,
    source_platform: '抖音',
    is_featured: false,
    score_overall: '72',
    created_at: '2026-06-04T08:00:00Z',
    content_markdown: null,
    analysis_result: null,
  },
  {
    id: '8',
    name: 'AI面试陪练',
    category: 'AI工具',
    description: '用AI模拟真实面试场景，帮助求职者练习面试对答',
    tags: ['AI', '招聘', '教育'],
    view_count: 890,
    likes_count: 33,
    source_platform: '知乎',
    is_featured: false,
    score_overall: '73',
    created_at: '2026-06-03T09:00:00Z',
    content_markdown: null,
    analysis_result: null,
  },
  {
    id: '9',
    name: 'AI知识付费',
    category: '内容创业',
    description: '用AI辅助制作课程/电子书/知识星球，降低内容生产成本',
    tags: ['AI', '知识付费', '教育'],
    view_count: 1450,
    likes_count: 48,
    source_platform: '即刻',
    is_featured: false,
    score_overall: '76',
    created_at: '2026-06-02T13:00:00Z',
    content_markdown: null,
    analysis_result: null,
  },
  {
    id: '10',
    name: 'AI电商设计',
    category: 'AI工具',
    description: '用AI生成电商主图、详情页、商品素材，服务淘宝/拼多多卖家',
    tags: ['AI', '电商', '设计'],
    view_count: 2100,
    likes_count: 41,
    source_platform: '运营录入',
    is_featured: false,
    score_overall: '70',
    created_at: '2026-06-01T10:00:00Z',
    content_markdown: null,
    analysis_result: null,
  },
];

export async function getFeaturedProjects(): Promise<Project[]> {
  return SEED_PROJECTS.filter((p) => p.is_featured).slice(0, 6);
}

export async function getHotProjects(): Promise<Project[]> {
  return [...SEED_PROJECTS]
    .sort((a, b) => b.view_count - a.view_count)
    .slice(0, 4);
}

export async function getLatestProjects(): Promise<Project[]> {
  return [...SEED_PROJECTS]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 4);
}

export async function getProjectById(id: string): Promise<Project | null> {
  const seed = SEED_PROJECTS.find((p) => p.id === id);
  if (seed) return seed;

  try {
    const { getAnalysisResult } = await import('@/lib/actions/analyze');
    const aiResult = await getAnalysisResult(id);
    if (aiResult) return aiResult;
  } catch { /* ignore */ }

  return null;
}

export async function getCases(params: {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}): Promise<{ items: Project[]; total: number }> {
  const { category, search, page = 1, limit = 12 } = params;

  let filtered = [...SEED_PROJECTS];

  if (category && category !== '全部') {
    filtered = filtered.filter((p) => p.category === category);
  }

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  // 按浏览量降序
  filtered.sort((a, b) => b.view_count - a.view_count);

  const total = filtered.length;
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return { items, total };
}

export async function getRelatedCases(currentId: string, limit = 3): Promise<Project[]> {
  const current = SEED_PROJECTS.find((p) => p.id === currentId);
  if (!current) return [];

  return SEED_PROJECTS
    .filter((p) => p.id !== currentId && p.category === current.category)
    .slice(0, limit);
}

export { SEED_PROJECTS };
