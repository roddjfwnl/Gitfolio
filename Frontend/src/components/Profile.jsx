import React, { useEffect, useRef, useState } from 'react';

export default function Profile({ user, onNavigate, onLogout }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full py-1 pl-2.5 pr-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 transition-colors"
        aria-label="사용자 프로필 메뉴"
      >
        <span className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
          {user.name}
        </span>
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.name} className="h-7 w-7 rounded-full object-cover" />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-neutral-200 dark:text-neutral-900">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-72 rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] border border-neutral-200/80 dark:border-neutral-800 z-50">
          <div className="flex items-center gap-3.5 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="h-11 w-11 rounded-full object-cover" />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                {user.name}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                @{user.githubId}
              </p>
            </div>
          </div>

          <div className="py-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
              <span>연동 상태</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                GitHub OAuth 연결됨
              </span>
            </div>
            <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
              <span>계정 이메일</span>
              <span className="font-medium text-neutral-800 dark:text-neutral-200">
                {user.email}
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('mypage');
              }}
              className="w-full rounded-2xl py-2.5 text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
            >
              마이페이지 설정
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="w-full rounded-2xl py-2.5 text-xs font-semibold text-white bg-neutral-900 dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
            >
              로그아웃
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
