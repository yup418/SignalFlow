'use server';

import { createClient as createServerClient } from '@/lib/supabase/server';

export async function incrementViewAction(projectId: string): Promise<void> {
  const supabase = await createServerClient();

  if (supabase) {
    try {
      await supabase.rpc('increment_view_count', { project_id: projectId });
    } catch (err) {
      console.warn('[View] 递增失败（非关键）:', err);
    }
  }
}
