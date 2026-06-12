-- ============================================================================
-- SignalFlow — 案例库扩展
-- 版本: V3
-- 变更: likes_count, content_markdown, 浏览计数触发器
-- ============================================================================

-- project 表新增字段
ALTER TABLE public.project ADD COLUMN IF NOT EXISTS content_markdown TEXT;
ALTER TABLE public.project ADD COLUMN IF NOT EXISTS likes_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.project ADD COLUMN IF NOT EXISTS category TEXT;

-- 浏览计数递增函数
CREATE OR REPLACE FUNCTION public.increment_view_count(project_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.project
    SET view_count = view_count + 1
    WHERE id = project_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 点赞切换函数（无则增，有则减）
CREATE OR REPLACE FUNCTION public.toggle_like(target_project_id UUID, target_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    liked BOOLEAN;
BEGIN
    IF EXISTS (SELECT 1 FROM public.favorite WHERE project_id = target_project_id AND user_id = target_user_id) THEN
        DELETE FROM public.favorite WHERE project_id = target_project_id AND user_id = target_user_id;
        UPDATE public.project SET likes_count = GREATEST(0, likes_count - 1) WHERE id = target_project_id;
        RETURN false;
    ELSE
        INSERT INTO public.favorite (user_id, project_id) VALUES (target_user_id, target_project_id)
        ON CONFLICT (user_id, project_id) DO NOTHING;
        UPDATE public.project SET likes_count = likes_count + 1 WHERE id = target_project_id;
        RETURN true;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 案例搜索索引（全文搜索）
CREATE INDEX IF NOT EXISTS idx_project_description_trgm ON public.project USING GIN (description gin_trgm_ops);
