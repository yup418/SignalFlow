-- ============================================================================
-- SignalFlow — 数据库初始迁移
-- 版本: V1.1
-- 说明: 基于 PRD V1.1，包含完整的表结构、索引、RLS 策略
-- ============================================================================

-- 扩展
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- 1. profiles — 用户资料（扩展 Supabase Auth）
-- ============================================================================
CREATE TABLE public.profiles (
    id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email           TEXT,
    nickname        TEXT,
    avatar_url      TEXT,
    vip_type        TEXT NOT NULL DEFAULT 'free'
                    CHECK (vip_type IN ('free', 'pro', 'vip')),
    vip_expire_at   TIMESTAMPTZ,
    daily_count     INTEGER NOT NULL DEFAULT 0,
    last_reset_at   DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- auth.users → profiles 自动同步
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

-- 每日次数复位（应用层惰性检查）
CREATE OR REPLACE FUNCTION public.reset_daily_count()
RETURNS VOID AS $$
BEGIN
    UPDATE public.profiles
    SET daily_count = 0, last_reset_at = CURRENT_DATE
    WHERE last_reset_at < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 2. project — 项目 / 案例（含缓存+来源字段）
-- ============================================================================
CREATE TABLE public.project (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                TEXT NOT NULL,
    category            TEXT,
    description         TEXT,
    tags                TEXT[] DEFAULT '{}',
    view_count          INTEGER NOT NULL DEFAULT 0,

    -- 缓存字段
    analysis_result     JSONB,
    analysis_hash       TEXT,
    last_analyzed_at    TIMESTAMPTZ,

    -- 来源字段
    source_url          TEXT,
    source_platform     TEXT,
    source_author       TEXT,
    source_publish_at   TIMESTAMPTZ,
    added_by            UUID REFERENCES public.profiles(id) ON DELETE SET NULL,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_project_analysis_hash ON public.project(analysis_hash);
CREATE INDEX idx_project_category ON public.project(category);
CREATE INDEX idx_project_created_at ON public.project(created_at DESC);
CREATE INDEX idx_project_platform ON public.project(source_platform);
CREATE INDEX idx_project_added_by ON public.project(added_by);
CREATE INDEX idx_project_name_trgm ON public.project USING GIN (name gin_trgm_ops);
CREATE INDEX idx_project_tags ON public.project USING GIN (tags);

-- ============================================================================
-- 3. analysis — 每次分析记录
-- ============================================================================
CREATE TABLE public.analysis (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id      UUID NOT NULL REFERENCES public.project(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    result          JSONB,
    error_msg       TEXT,
    tokens_used     INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_analysis_user_id ON public.analysis(user_id);
CREATE INDEX idx_analysis_project_id ON public.analysis(project_id);
CREATE INDEX idx_analysis_status ON public.analysis(status);
CREATE INDEX idx_analysis_created_at ON public.analysis(created_at DESC);

-- ============================================================================
-- 4. favorite — 收藏
-- ============================================================================
CREATE TABLE public.favorite (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id  UUID NOT NULL REFERENCES public.project(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, project_id)
);

CREATE INDEX idx_favorite_user_id ON public.favorite(user_id);

-- ============================================================================
-- 5. usage_log — API 使用审计
-- ============================================================================
CREATE TABLE public.usage_log (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id  UUID REFERENCES public.project(id) ON DELETE SET NULL,
    action      TEXT NOT NULL CHECK (action IN ('analyze', 'view')),
    tokens      INTEGER DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_usage_log_user_date ON public.usage_log(user_id, created_at DESC);
CREATE INDEX idx_usage_log_created_at ON public.usage_log(created_at DESC);

-- ============================================================================
-- updated_at 触发器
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

-- ============================================================================
-- Row Level Security
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorite  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_own ON public.profiles
    FOR SELECT USING (id = auth.uid());
CREATE POLICY profiles_update_own ON public.profiles
    FOR UPDATE USING (id = auth.uid());

CREATE POLICY project_select_all ON public.project
    FOR SELECT USING (true);
CREATE POLICY project_insert_auth ON public.project
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY project_update_auth ON public.project
    FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY analysis_select_own ON public.analysis
    FOR SELECT USING (user_id = auth.uid());
CREATE POLICY analysis_insert_own ON public.analysis
    FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY analysis_update_own ON public.analysis
    FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY favorite_select_own ON public.favorite
    FOR SELECT USING (user_id = auth.uid());
CREATE POLICY favorite_insert_own ON public.favorite
    FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY favorite_delete_own ON public.favorite
    FOR DELETE USING (user_id = auth.uid());

CREATE POLICY usage_log_select_own ON public.usage_log
    FOR SELECT USING (user_id = auth.uid());
CREATE POLICY usage_log_insert_service ON public.usage_log
    FOR INSERT WITH CHECK (auth.role() = 'service_role' OR user_id = auth.uid());

-- ============================================================================
-- 种子数据：1 个完整案例 + 9 个基础案例
-- ============================================================================
INSERT INTO public.project (name, category, description, tags, source_platform, source_author, analysis_result)
VALUES (
    'AI简历优化',
    'AI工具',
    '利用AI帮助求职者优化简历、模拟面试、匹配岗位，提升面试通过率',
    ARRAY['AI', '招聘', '求职', 'SaaS'],
    '运营录入',
    'SignalFlow团队',
    '{
        "overview": "AI简历优化是2026年最确定的AI+招聘赛道之一。",
        "market": {"demand": "市场超百亿，年增长率超200%", "target_users": ["应届生","跳槽者","海归"], "pain_points": ["简历石沉大海","不会写亮点","不懂ATS"]},
        "competition": {"level": "中等", "players": ["Zhaopin AI","Resume.io"], "gap": "重模板轻诊断", "advantage": "DeepSeek中文理解强"},
        "business": {"model": "SaaS订阅+单次付费", "how_to_charge": "为提升面试机会付费", "closing_method": "免费诊断→看到缺陷→付费优化"},
        "pricing": {"free": "AI诊断1次", "basic": "19元/份", "pro": "49元/月", "enterprise": "定制报价"},
        "acquisition": {"channels": ["小红书","抖音","B站","校园"], "first_customer": "小红书发改简历对比帖"},
        "roadmap": {"day_1_3": "研究10篇高赞求职帖", "day_7": "发对比帖获10个用户", "day_30": "100用户/月入2000", "day_90": "上线面试模拟/月入破万"},
        "risk": {"biggest_risk": "AI质量不可控", "biggest_opportunity": "AI+招聘是2026最确定场景", "worth_it": true, "entry_difficulty": "低"},
        "score": {"demand": 92, "competition": 34, "startup_cost": 85, "payback_period": 80, "tech_threshold": 88, "overall": 89}
    }'::jsonb
);

INSERT INTO public.project (name, category, description, tags, source_platform) VALUES
('AI儿童绘本', 'AI工具', 'AI生成儿童绘本故事和插图，通过电商/电子书/打印销售', ARRAY['AI','儿童','内容创作','电商'], '运营录入'),
('AI宠物写真', 'AI工具', 'AI生成宠物艺术写真，小红书引流+私域成交', ARRAY['AI','宠物','电商','小红书'], '运营录入'),
('AI图文带货', '内容创业', 'AI生成种草图文，抖音/小红书挂车带货赚佣金', ARRAY['AI','带货','内容创业'], '运营录入'),
('AI数字人直播', 'AI工具', 'AI数字人24小时直播带货，降低真人主播成本', ARRAY['AI','数字人','直播','电商'], '运营录入'),
('Cursor代开发', '独立开发', '用Cursor/AI工具接外包开发项目，AI辅助提效5-10倍', ARRAY['AI','开发','外包','独立开发'], '运营录入'),
('AI面试陪练', 'AI工具', 'AI模拟真实面试场景，帮助求职者练习面试对答', ARRAY['AI','招聘','教育'], '运营录入'),
('AI小红书起号', '内容创业', 'AI生成小红书笔记内容、选题规划、封面设计，批量起号', ARRAY['AI','小红书','内容创业'], '运营录入'),
('AI知识付费', '内容创业', 'AI辅助制作课程/电子书/知识星球，降低内容生产成本', ARRAY['AI','知识付费','教育'], '运营录入'),
('AI电商设计', 'AI工具', 'AI生成电商主图、详情页、商品素材，服务淘宝/拼多多卖家', ARRAY['AI','电商','设计'], '运营录入'),
('AI视频剪辑', 'AI工具', 'AI自动剪辑短视频、加字幕、配BGM，服务自媒体创作者', ARRAY['AI','视频','内容创作'], '运营录入');
