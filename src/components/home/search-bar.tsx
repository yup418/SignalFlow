'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { analyzeProjectAction } from '@/lib/actions/analyze';
import { cn } from '@/lib/utils';

const SUGGESTIONS = [
  'AI简历优化',
  'AI儿童绘本',
  'AI宠物写真',
  'AI图文带货',
  'AI数字人直播',
  'Cursor代开发',
  'AI面试陪练',
  'AI小红书起号',
];

export function SearchBar() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filtered, setFiltered] = useState<string[]>([]);

  useEffect(() => {
    if (query.length > 0) {
      setFiltered(
        SUGGESTIONS.filter((s) => s.toLowerCase().includes(query.toLowerCase()))
      );
    } else {
      setFiltered(isFocused ? SUGGESTIONS : []);
    }
  }, [query, isFocused]);

  const handleSubmit = useCallback(async (value: string) => {
    const q = value.trim();
    if (!q || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeProjectAction(q);

      if ('error' in result) {
        setError(result.error);
        setIsLoading(false);
        return;
      }

      if (result.projectId) {
        router.push(`/analysis/${result.projectId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '分析请求失败');
      setIsLoading(false);
    }
  }, [isLoading, router]);

  return (
    <div className="relative w-full max-w-2xl">
      <div
        className={cn(
          'flex items-center gap-2 rounded-2xl border-2 bg-white px-5 py-3 shadow-sm transition-all duration-200 dark:bg-zinc-900',
          isFocused
            ? 'border-indigo-400 shadow-lg shadow-indigo-500/10 dark:border-indigo-500'
            : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600',
          isLoading && 'opacity-80'
        )}
      >
        {/* Icon */}
        {isLoading ? (
          <svg className="h-5 w-5 animate-spin text-indigo-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <svg className="h-5 w-5 shrink-0 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
        )}

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setError(null); }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit(query);
          }}
          placeholder={isLoading ? 'AI 分析中...' : '输入项目名称，AI 即刻分析...'}
          disabled={isLoading}
          className="flex-1 bg-transparent text-base text-zinc-900 placeholder-zinc-400 outline-none disabled:cursor-wait dark:text-zinc-50 dark:placeholder-zinc-500"
          aria-label="搜索赚钱项目"
        />

        <button
          type="button"
          disabled={isLoading || !query.trim()}
          onClick={() => handleSubmit(query)}
          className={cn(
            'shrink-0 rounded-xl px-4 py-1.5 text-sm font-medium text-white shadow-sm transition-all',
            isLoading || !query.trim()
              ? 'cursor-not-allowed bg-zinc-300 dark:bg-zinc-700'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 hover:shadow-md'
          )}
        >
          {isLoading ? '分析中' : '分析'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-2 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400">
          <div className="flex items-center gap-2">
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
            </svg>
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="ml-auto text-red-400 hover:text-red-600"
              aria-label="关闭错误提示"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Suggestions dropdown */}
      {isFocused && !isLoading && (query.length === 0 || filtered.length > 0) && (
        <div className="absolute left-0 right-0 top-full z-10 mt-2 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
          {query.length === 0 && (
            <div className="px-4 pb-1 pt-3 text-xs font-medium text-zinc-400 dark:text-zinc-500">
              热门搜索
            </div>
          )}
          <div className="py-1">
            {(query.length === 0 ? SUGGESTIONS : filtered).map((s) => (
              <button
                key={s}
                type="button"
                disabled={isLoading}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-wait dark:text-zinc-300 dark:hover:bg-zinc-800"
                onMouseDown={() => handleSubmit(s)}
              >
                <svg className="h-4 w-4 shrink-0 text-zinc-400" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                </svg>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
