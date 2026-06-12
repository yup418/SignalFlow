-- ============================================================================
-- SignalFlow — RBAC 支持迁移
-- 版本: V2
-- 变更: 扩展 vip_type 支持 admin 角色，添加限流辅助函数
-- ============================================================================

-- 扩展 vip_type CHECK 约束支持 admin
ALTER TABLE public.profiles
DROP CONSTRAINT IF EXISTS profiles_vip_type_check;

ALTER TABLE public.profiles
ADD CONSTRAINT profiles_vip_type_check
CHECK (vip_type IN ('free', 'pro', 'vip', 'admin'));

-- 添加 is_admin 便捷查询（可选）
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = user_id AND vip_type = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 每日分析次数递增函数
CREATE OR REPLACE FUNCTION public.increment_daily_count(user_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.profiles
    SET daily_count = daily_count + 1
    WHERE id = user_id
      AND (last_reset_at IS NULL OR last_reset_at < CURRENT_DATE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 每日次数重置函数（管理员/定时任务调用）
CREATE OR REPLACE FUNCTION public.reset_all_daily_counts()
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- profiles 的 admin 可见策略（管理员可查看所有 profile）
CREATE POLICY profiles_select_admin ON public.profiles
    FOR SELECT USING (
        auth.uid() IN (
            SELECT id FROM public.profiles WHERE vip_type = 'admin'
        )
    );

-- 为已有的 admin 用户创建一条示例（可选，开发阶段用）
-- INSERT INTO public.profiles (id, email, nickname, vip_type)
-- VALUES ('00000000-0000-0000-0000-000000000001', 'admin@signalflow.ai', 'Admin', 'admin')
-- ON CONFLICT (id) DO NOTHING;
