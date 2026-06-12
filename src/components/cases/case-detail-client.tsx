'use client';

import { useState, useEffect, useCallback } from 'react';
import { toggleLikeAction } from '@/lib/actions/like';
import { incrementViewAction } from '@/lib/actions/view';

interface CaseDetailClientProps {
  projectId: string;
  likesCount: number;
  viewCount: number;
}

export function CaseDetailClient({ projectId, likesCount, viewCount }: CaseDetailClientProps) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(likesCount);
  const [isLiking, setIsLiking] = useState(false);

  // 记录浏览
  useEffect(() => {
    incrementViewAction(projectId).catch(() => {});
  }, [projectId]);

  const handleLike = useCallback(async () => {
    if (isLiking) return;
    setIsLiking(true);

    try {
      const result = await toggleLikeAction(projectId);
      if (result.error) {
        console.warn('[Like]', result.error);
        return;
      }
      setLiked(result.liked);
      setLikes(result.likesCount);
    } catch {
      // ignore
    } finally {
      setIsLiking(false);
    }
  }, [projectId, isLiking]);

  return (
    <div className="mt-5 flex items-center gap-4">
      {/* View count */}
      <div className="flex items-center gap-1.5 text-sm text-zinc-400 dark:text-zinc-500">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
        <span>{viewCount} 次浏览</span>
      </div>

      {/* Like button */}
      <button
        type="button"
        onClick={handleLike}
        disabled={isLiking}
        className="flex items-center gap-1.5 text-sm transition-colors disabled:opacity-50"
      >
        {liked ? (
          <svg className="h-4 w-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" />
          </svg>
        ) : (
          <svg className="h-4 w-4 text-zinc-400 hover:text-red-400" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
          </svg>
        )}
        <span className={liked ? 'text-red-500' : 'text-zinc-500 dark:text-zinc-400'}>
          {likes}
        </span>
      </button>
    </div>
  );
}
