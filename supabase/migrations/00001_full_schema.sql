-- ============================================================================
-- SignalFlow — 完整数据库设计
-- 兼容 PostgreSQL 17
-- 表: profiles, project, analysis, favorite, usage_log, vip_order, system_config
-- ============================================================================

-- ============================================================================
-- 0. 扩展
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- 模糊搜索
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements"; -- 查询性能分析（生产环境用）

-- ============================================================================
-- 1. profiles — 用户表
-- ============================================================================
-- 说明：扩展 Supabase Auth，每个 auth.users 记录自动同步一条 profile
-- 行数预估：MVP 500 行 / 成熟期 10 万+ 行
-- 查询模式：按 id 查单条（每次请求），按 vip_type 查（定时任务）
-- ============================================================================
CREATE TABLE public.profiles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           TEXT,
    nickname        TEXT,
    avatar_url      TEXT,
    bio             TEXT,                          -- 用户简介（新）
    vip_type        TEXT NOT NULL DEFAULT 'free'
                    CHECK (vip_type IN ('free', 'pro', 'vip')),
    vip_expire_at   TIMESTAMPTZ,
    daily_count     INTEGER NOT NULL DEFAULT 0,    -- 当日已用次数
    last_reset_at   DATE NOT NULL DEFAULT CURRENT_DATE, -- 上次重置日期
    is_banned       BOOLEAN NOT NULL DEFAULT false, -- 是否封禁（新）
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS '用户资料，与 auth.users 一一对应';
COMMENT ON COLUMN public.profiles.vip_type IS '会员类型: free=免费, pro=专业版, vip=高级版';
COMMENT ON COLUMN public.profiles.daily_count IS '当日已使用的分析次数，超过限额则拦截';
COMMENT ON COLUMN public.profiles.last_reset_at IS '每日次数重置日期，last_reset_at < CURRENT_DATE 时重置为 0';
COMMENT ON COLUMN public.profiles.is_banned IS '是否被封禁，封禁用户所有API请求直接拒绝';

-- auth.users → profiles 自动同步触发器
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, nickname, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email),
        NEW.raw_user_meta_data ->> 'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- 每日次数复位函数（应用层在处理请求前惰性调用）
CREATE OR REPLACE FUNCTION public.reset_daily_count()
RETURNS INTEGER AS $$
DECLARE
    affected INTEGER;
BEGIN
    UPDATE public.profiles
    SET daily_count = 0, last_reset_at = CURRENT_DATE
    WHERE last_reset_at < CURRENT_DATE AND daily_count > 0;
    GET DIAGNOSTICS affected = ROW_COUNT;
    RETURN affected;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.reset_daily_count IS '每天首次调用时，将所有 last_reset_at 早于今天的用户次数归零';

-- ============================================================================
-- 2. project — 项目表
-- ============================================================================
-- 说明：存储所有可分析的赚钱项目。相同名称的项目只存储一条。
-- 行数预估：MVP 50 行 / 成熟期 5000+ 行
-- 查询模式：按 name 精确查找（搜索），按 score 排序（机会流），按 category 筛选
-- ============================================================================
CREATE TABLE public.project (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                TEXT NOT NULL,              -- 项目名称，如"AI简历优化"
    category            TEXT,                       -- 分类：AI工具/副业/内容创业/独立开发/电商
    description         TEXT,                       -- 简短描述
    tags                TEXT[] DEFAULT '{}',        -- 标签数组
    view_count          INTEGER NOT NULL DEFAULT 0, -- 浏览计数

    -- 缓存字段：相同的项目名只调一次 AI，后续直接返回缓存
    analysis_result     JSONB,                      -- 完整分析结果（9段式）
    analysis_hash       TEXT,                       -- project_name + category 的 hash，用于去重
    last_analyzed_at    TIMESTAMPTZ,                -- 最近分析时间，超过 7 天视为过期

    -- 来源字段：追踪案例从何处来，防止案例库枯竭
    source_url          TEXT,                       -- 原文链接
    source_platform     TEXT,                       -- 来源：小红书 / 即刻 / Product Hunt / 运营录入
    source_author       TEXT,                       -- 原作者/账号
    source_publish_at   TIMESTAMPTZ,                -- 原文发布时间
    added_by            UUID REFERENCES public.profiles(id) ON DELETE SET NULL, -- 提交者

    is_published        BOOLEAN NOT NULL DEFAULT true, -- 是否在前端展示（新，用于审核控制）
    is_featured         BOOLEAN NOT NULL DEFAULT false,-- 是否推荐（新，机会流置顶）
    score_overall       INTEGER,                     -- 综合评分缓存（新，用于排序，0-100）

    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.project IS '赚钱项目/案例库，含分析结果缓存。同名项目只有一条记录';
COMMENT ON COLUMN public.project.analysis_hash IS 'name 的 MD5 hash，用于快速判重：INSERT 前先查 hash 是否存在';
COMMENT ON COLUMN public.project.analysis_result IS '9段式 JSON：overview, market, competition, business, pricing, acquisition, roadmap, risk, score';
COMMENT ON COLUMN public.project.score_overall IS 'analysis_result->score->overall 的反范式缓存，用于 ORDER BY 不走 JSON 索引';
COMMENT ON COLUMN public.project.is_published IS 'false 表示管理员下架，前端不展示';
COMMENT ON COLUMN public.project.is_featured IS 'true 则在机会流置顶';

-- ============================================================================
-- 3. analysis — 分析记录表
-- ============================================================================
-- 说明：每次用户触发的 AI 分析记录。一条 project 可对应多条 analysis。
-- 行数预估：MVP 500 行 / 成熟期 10 万+ 行
-- 查询模式：按 user_id 查历史（分页 DESC），按 status 查待处理（后台轮询）
-- ============================================================================
CREATE TABLE public.analysis (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id      UUID NOT NULL REFERENCES public.project(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    result          JSONB,                          -- 完整分析结果（与 project.analysis_result 结构一致）
    error_msg       TEXT,                           -- 失败原因
    tokens_used     INTEGER DEFAULT 0,              -- DeepSeek token 消耗（计费用）
    model_name      TEXT DEFAULT 'deepseek-chat',   -- 使用的模型（新）
    started_at      TIMESTAMPTZ,                    -- 开始处理时间（新）
    completed_at    TIMESTAMPTZ,                    -- 完成时间（新）
    duration_ms     INTEGER,                        -- 耗时毫秒（新）
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.analysis IS 'AI 分析日志，记录每次分析请求的全生命周期';
COMMENT ON COLUMN public.analysis.status IS 'pending=等待处理, processing=AI分析中, completed=完成, failed=失败';
COMMENT ON COLUMN public.analysis.tokens_used IS 'DeepSeek API 返回的 token 数，用于成本核算';
COMMENT ON COLUMN public.analysis.duration_ms IS '从 started_at 到 completed_at 的毫秒数，用于性能监控';

-- ============================================================================
-- 4. favorite — 收藏表
-- ============================================================================
-- 说明：用户收藏项目，多对多关系
-- 行数预估：MVP 200 行 / 成熟期 2 万+ 行
-- 查询模式：按 user_id 查收藏列表，按 (user_id, project_id) 查是否已收藏
-- ============================================================================
CREATE TABLE public.favorite (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id  UUID NOT NULL REFERENCES public.project(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.favorite IS '用户收藏的项目，user_id + project_id 唯一';

-- ============================================================================
-- 5. usage_log — 使用日志表
-- ============================================================================
-- 说明：记录用户的关键行为，用于审计、计费、数据分析
-- 行数预估：MVP 2000 行 / 成熟期 50 万+ 行（需考虑分区归档）
-- 查询模式：按 user_id 查最近记录，按时间范围查统计报表
-- ============================================================================
CREATE TABLE public.usage_log (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id  UUID REFERENCES public.project(id) ON DELETE SET NULL,
    action      TEXT NOT NULL CHECK (action IN ('analyze', 'view', 'search', 'submit_case')),
    tokens      INTEGER DEFAULT 0,                  -- 仅 analyze 时有值
    ip_address  INET,                               -- 来源 IP（新，安全审计用）
    user_agent  TEXT,                               -- UA（新）
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.usage_log IS '用户行为审计日志，仅关键操作记录（analyze/view/search/submit_case）';
COMMENT ON COLUMN public.usage_log.action IS 'analyze=分析, view=查看详情, search=搜索, submit_case=提交案例';

-- ============================================================================
-- 6. vip_order — 会员订单表（新）
-- ============================================================================
-- 说明：记录用户购买会员的完整订单信息
-- 行数预估：MVP 50 行 / 成熟期 5000+ 行
-- 查询模式：按 user_id 查历史订单，按 payment_status 查待处理
-- ============================================================================
CREATE TABLE public.vip_order (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    order_no        TEXT NOT NULL,                   -- 订单号，如 SF20260611001
    plan_type       TEXT NOT NULL CHECK (plan_type IN ('pro', 'vip')),  -- 购买的会员类型
    period_months   INTEGER NOT NULL DEFAULT 1,      -- 购买时长（月）
    amount          INTEGER NOT NULL,                -- 实付金额（分，避免浮点数精度问题）
    currency        TEXT NOT NULL DEFAULT 'CNY',      -- 币种
    payment_method  TEXT,                             -- 支付方式：wechat / alipay / manual
    payment_status  TEXT NOT NULL DEFAULT 'pending'
                    CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    paid_at         TIMESTAMPTZ,                      -- 支付时间
    vip_start_at    TIMESTAMPTZ,                      -- 会员生效时间
    vip_end_at      TIMESTAMPTZ,                      -- 会员到期时间
    remark          TEXT,                              -- 备注（客服手动备注）
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.vip_order IS '会员订单，所有付费记录的权威来源';
COMMENT ON COLUMN public.vip_order.amount IS '金额以"分"为单位存储，避免浮点数精度问题。39元 = 3900，99元 = 9900';
COMMENT ON COLUMN public.vip_order.order_no IS '订单号格式：SF + YYYYMMDD + 4位序列号，如 SF202606110001';
COMMENT ON COLUMN public.vip_order.payment_status IS 'pending=待支付, paid=已支付, failed=支付失败, refunded=已退款';
COMMENT ON COLUMN public.vip_order.vip_end_at IS '会员到期时间，profiles.vip_expire_at 的反范式冗余，用于快速查询';

-- ============================================================================
-- 7. system_config — 系统配置表（新）
-- ============================================================================
-- 说明：存储运行时可修改的系统配置，避免改代码重启
-- 行数预估：永远不超过 100 行
-- 查询模式：按 key 查单条，全量缓存
-- ============================================================================
CREATE TABLE public.system_config (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key             TEXT NOT NULL,                   -- 配置键
    value           JSONB NOT NULL,                  -- 配置值（JSONB 支持结构化）
    description     TEXT,                            -- 配置说明
    is_public       BOOLEAN NOT NULL DEFAULT false,  -- 是否可暴露给前端（新）
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.system_config IS '系统运行时配置，修改立即可用，无需重启';
COMMENT ON COLUMN public.system_config.key IS '配置键，如 daily_free_limit / pro_price / vip_price / deepseek_model';
COMMENT ON COLUMN public.system_config.is_public IS 'true 时可通过公开 API 获取（如定价信息），false 仅服务端可读';

-- ============================================================================
-- 唯一索引（保障数据完整性）
-- ============================================================================
-- profiles: email 唯一（虽然 Supabase Auth 已保障，但业务层二次保障）
CREATE UNIQUE INDEX idx_profiles_email_uniq ON public.profiles(email) WHERE email IS NOT NULL;

-- project: name 唯一（同一个项目名不应该有两条记录）
CREATE UNIQUE INDEX idx_project_name_uniq ON public.project(name);

-- project: analysis_hash 唯一（缓存判重，hash 相同的直接返回）
CREATE UNIQUE INDEX idx_project_analysis_hash_uniq ON public.project(analysis_hash) WHERE analysis_hash IS NOT NULL;

-- favorite: 同一用户不能重复收藏同一个项目
CREATE UNIQUE INDEX idx_favorite_user_project_uniq ON public.favorite(user_id, project_id);

-- vip_order: 订单号唯一
CREATE UNIQUE INDEX idx_vip_order_no_uniq ON public.vip_order(order_no);

-- system_config: 配置键唯一
CREATE UNIQUE INDEX idx_system_config_key_uniq ON public.system_config(key);

-- ============================================================================
-- 普通索引（加速查询）
-- ============================================================================

-- profiles: 会员状态查询（定时任务：检查过期会员）
CREATE INDEX idx_profiles_vip_type ON public.profiles(vip_type) WHERE vip_type != 'free';
CREATE INDEX idx_profiles_vip_expire ON public.profiles(vip_expire_at) WHERE vip_expire_at IS NOT NULL;

-- project: 分类筛选
CREATE INDEX idx_project_category ON public.project(category) WHERE category IS NOT NULL;

-- project: 机会流排序（推荐项目置顶 + 评分降序）
CREATE INDEX idx_project_featured_score ON public.project(is_featured DESC, score_overall DESC NULLS LAST) WHERE is_published = true;

-- project: 来源平台统计
CREATE INDEX idx_project_platform ON public.project(source_platform) WHERE source_platform IS NOT NULL;

-- project: 提交者查询
CREATE INDEX idx_project_added_by ON public.project(added_by) WHERE added_by IS NOT NULL;

-- project: 发布时间排序
CREATE INDEX idx_project_created_at ON public.project(created_at DESC);

-- project: 最近分析的缓存（用于判断缓存过期）
CREATE INDEX idx_project_last_analyzed ON public.project(last_analyzed_at) WHERE analysis_result IS NOT NULL;

-- project: Gin 全文搜索
CREATE INDEX idx_project_name_trgm ON public.project USING GIN (name gin_trgm_ops);
CREATE INDEX idx_project_tags ON public.project USING GIN (tags);

-- analysis: 用户分析历史（分页查询）
CREATE INDEX idx_analysis_user_id ON public.analysis(user_id, created_at DESC);

-- analysis: 项目分析记录
CREATE INDEX idx_analysis_project_id ON public.analysis(project_id);

-- analysis: 后台轮询处理（查 pending 记录）
CREATE INDEX idx_analysis_status ON public.analysis(status) WHERE status IN ('pending', 'processing');

-- analysis: 性能分析（查慢查询）
CREATE INDEX idx_analysis_duration ON public.analysis(duration_ms) WHERE duration_ms IS NOT NULL;

-- analysis: token 统计（成本核算）
CREATE INDEX idx_analysis_tokens ON public.analysis(tokens_used) WHERE tokens_used > 0;

-- usage_log: 用户最近行为
CREATE INDEX idx_usage_log_user_date ON public.usage_log(user_id, created_at DESC);

-- usage_log: 行为类型统计
CREATE INDEX idx_usage_log_action ON public.usage_log(action, created_at DESC);

-- usage_log: 按天聚合统计（报表用）
CREATE INDEX idx_usage_log_date ON public.usage_log((created_at::date) DESC);

-- vip_order: 用户订单历史
CREATE INDEX idx_vip_order_user ON public.vip_order(user_id, created_at DESC);

-- vip_order: 支付状态查询（待处理订单）
CREATE INDEX idx_vip_order_payment ON public.vip_order(payment_status) WHERE payment_status = 'pending';

-- ============================================================================
-- updated_at 触发器（通用）
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_project_updated_at
    BEFORE UPDATE ON public.project
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_analysis_updated_at
    BEFORE UPDATE ON public.analysis
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_vip_order_updated_at
    BEFORE UPDATE ON public.vip_order
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_system_config_updated_at
    BEFORE UPDATE ON public.system_config
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- RLS 行级安全策略
-- ============================================================================
ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorite      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_log     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_order     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

-- profiles: 用户只能看/改自己的资料，管理员可看全部
CREATE POLICY profiles_select_own ON public.profiles
    FOR SELECT USING (id = auth.uid());
CREATE POLICY profiles_update_own ON public.profiles
    FOR UPDATE USING (id = auth.uid());

-- project: 公开发布的可见，认证用户可新增/编辑，管理员可管理全部
CREATE POLICY project_select_published ON public.project
    FOR SELECT USING (is_published = true OR auth.role() = 'authenticated');
CREATE POLICY project_insert_auth ON public.project
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY project_update_own ON public.project
    FOR UPDATE USING (auth.role() = 'authenticated');

-- analysis: 用户只能看自己的，管理员可看全部
CREATE POLICY analysis_select_own ON public.analysis
    FOR SELECT USING (user_id = auth.uid());
CREATE POLICY analysis_insert_own ON public.analysis
    FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY analysis_update_system ON public.analysis
    FOR UPDATE USING (user_id = auth.uid() OR auth.role() = 'service_role');

-- favorite: 用户管理自己的收藏
CREATE POLICY favorite_select_own ON public.favorite
    FOR SELECT USING (user_id = auth.uid());
CREATE POLICY favorite_insert_own ON public.favorite
    FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY favorite_delete_own ON public.favorite
    FOR DELETE USING (user_id = auth.uid());

-- usage_log: service_role 写入，用户可读自己的
CREATE POLICY usage_log_select_own ON public.usage_log
    FOR SELECT USING (user_id = auth.uid() OR auth.role() = 'service_role');
CREATE POLICY usage_log_insert_system ON public.usage_log
    FOR INSERT WITH CHECK (auth.role() = 'service_role' OR auth.role() = 'authenticated');

-- vip_order: 用户看自己的，管理员看全部
CREATE POLICY vip_order_select_own ON public.vip_order
    FOR SELECT USING (user_id = auth.uid() OR auth.role() = 'service_role');
CREATE POLICY vip_order_insert_system ON public.vip_order
    FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY vip_order_update_system ON public.vip_order
    FOR UPDATE USING (auth.role() = 'service_role');

-- system_config: 公开配置所有人可读，机密配置仅服务端
CREATE POLICY system_config_select_public ON public.system_config
    FOR SELECT USING (is_public = true OR auth.role() = 'service_role');
CREATE POLICY system_config_insert_admin ON public.system_config
    FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY system_config_update_admin ON public.system_config
    FOR UPDATE USING (auth.role() = 'service_role');

-- ============================================================================
-- 初始配置数据
-- ============================================================================
INSERT INTO public.system_config (key, value, description, is_public) VALUES
('daily_free_limit', '3', '免费用户每日分析次数上限', true),
('pro_price', '3900', 'PRO 会员价格（分），39元', true),
('pro_period_months', '1', 'PRO 会员时长（月）', true),
('vip_price', '9900', 'VIP 会员价格（分），99元', true),
('vip_period_months', '1', 'VIP 会员时长（月）', true),
('deepseek_model', '"deepseek-chat"', 'AI 分析模型', false),
('deepseek_temperature', '0.7', 'AI 温度参数', false),
('cache_ttl_days', '7', '分析结果缓存过期天数', false),
('site_name', '"SignalFlow"', '站点名称', true),
('site_description', '"发现赚钱机会，更快一步"', '站点描述', true);

-- ============================================================================
-- 种子数据：10 个热门案例
-- ============================================================================
INSERT INTO public.project (name, category, description, tags, source_platform, source_author, is_featured, score_overall, analysis_result)
VALUES (
    'AI简历优化',
    'AI工具',
    '利用AI帮助求职者优化简历、模拟面试、匹配岗位，提升面试通过率',
    ARRAY['AI', '招聘', '求职', 'SaaS'],
    '运营录入',
    'SignalFlow团队',
    true,
    89,
    '{
        "overview": "AI简历优化是2026年最确定的AI+招聘赛道之一。用户上传简历，AI自动诊断、优化、匹配岗位，市场需求旺盛，付费意愿强。",
        "market": {"demand": "2026年中国求职者超2亿，简历优化市场超百亿，AI简历工具年增长率超200%", "target_users": ["应届毕业生","社招跳槽者","海归求职者","自由职业者"], "pain_points": ["简历石沉大海","不会写亮点","不懂ATS筛选规则","面试通过率低"]},
        "competition": {"level": "中等", "players": ["Zhaopin AI简历","Lekani","Resume.io"], "gap": "现有产品重模板轻诊断，缺乏AI深度优化能力", "advantage": "DeepSeek中文理解能力强于GPT，简历优化质量更高"},
        "business": {"model": "SaaS订阅+单次付费", "how_to_charge": "用户为提升面试机会付费", "closing_method": "免费诊断 → 看到缺陷 → 付费优化"},
        "pricing": {"free": "AI简历诊断（限1次）", "basic": "19元/份 AI优化简历", "pro": "49元/月 无限修改+面试模拟", "enterprise": "定制报价 批量招聘优化"},
        "acquisition": {"channels": ["小红书（晒前后对比）","抖音（面试技巧短视频）","B站（求职教学视频）","校园渠道合作"], "first_customer": "在小红书发布'AI简历改前改后对比'笔记，自然流量即可获客"},
        "roadmap": {"day_1_3": "选择一个目标岗位（如Java开发），在小红书/B站搜索10篇高赞求职帖子，了解用户痛点", "day_7": "完成AI简历诊断MVP，在小红书发布改简历对比帖，获取前10个用户", "day_30": "优化AI诊断准确率，积累100个用户，月收入达2000元", "day_90": "上线面试模拟功能，月收入破万，建立小红书求职矩阵号"},
        "risk": {"biggest_risk": "AI简历质量不可控，用户拿到差的优化结果会流失", "biggest_opportunity": "AI+招聘是2026最确定的落地场景之一", "entry_difficulty": "低 — 不需要特殊资质，AI API+前端即可启动"},
        "score": {"demand": 92, "competition": 34, "startup_cost": 85, "payback_period": 80, "tech_threshold": 88, "overall": 89}
    }'::jsonb
);

INSERT INTO public.project (name, category, description, tags, source_platform, is_featured, score_overall) VALUES
('AI儿童绘本', 'AI工具', 'AI生成儿童绘本故事和插图，通过电商/电子书/打印销售', ARRAY['AI','儿童','内容创作','电商'], '运营录入', true, 86),
('AI宠物写真', 'AI工具', 'AI生成宠物艺术写真，小红书引流+私域成交', ARRAY['AI','宠物','电商','小红书'], '运营录入', true, 78),
('AI图文带货', '内容创业', 'AI生成种草图文，抖音/小红书挂车带货赚佣金', ARRAY['AI','带货','内容创业'], '运营录入', true, 91),
('AI数字人直播', 'AI工具', 'AI数字人24小时直播带货，降低真人主播成本', ARRAY['AI','数字人','直播','电商'], '运营录入', false, 72),
('Cursor代开发', '独立开发', '用Cursor/AI工具接外包开发项目，AI辅助提效5-10倍', ARRAY['AI','开发','外包','独立开发'], '运营录入', true, 84),
('AI面试陪练', 'AI工具', 'AI模拟真实面试场景，帮助求职者练习面试对答', ARRAY['AI','招聘','教育'], '运营录入', false, 73),
('AI小红书起号', '内容创业', 'AI生成小红书笔记内容、选题规划、封面设计，批量起号', ARRAY['AI','小红书','内容创业'], '运营录入', true, 88),
('AI知识付费', '内容创业', 'AI辅助制作课程/电子书/知识星球，降低内容生产成本', ARRAY['AI','知识付费','教育'], '运营录入', false, 76),
('AI电商设计', 'AI工具', 'AI生成电商主图、详情页、商品素材，服务淘宝/拼多多卖家', ARRAY['AI','电商','设计'], '运营录入', false, 70),
('AI视频剪辑', 'AI工具', 'AI自动剪辑短视频、加字幕、配BGM，服务自媒体创作者', ARRAY['AI','视频','内容创作'], '运营录入', false, 74);

-- ============================================================================
-- 数据库维护：统计信息更新（生产环境定期运行）
-- ============================================================================
-- ANALYZE public.profiles;
-- ANALYZE public.project;
-- ANALYZE public.analysis;
-- ANALYZE public.favorite;
-- ANALYZE public.usage_log;
-- ANALYZE public.vip_order;
-- ANALYZE public.system_config;
