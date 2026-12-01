import React from 'react';

export default function Login({ darkMode, onToggleDarkMode }) {
  const handleGitHubOAuth = () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
    window.location.href = `${apiUrl}/auth/github`;
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] flex flex-col justify-between transition-colors">
      {/* 상단 최소 헤더 */}
      <div className="w-full px-6 sm:px-10 h-14 flex items-center justify-between border-b border-neutral-200/80 dark:border-neutral-800 bg-white/80 dark:bg-[#111111]/80 backdrop-blur-md">
        <span className="text-xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
          Gitfolio
        </span>
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="p-2 rounded-full text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          aria-label="테마 전환"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      {/* 중앙 로그인 카드 */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-[2rem] bg-white dark:bg-[#1C1C1E] p-8 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-neutral-200/60 dark:border-neutral-800">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
              Gitfolio
            </h1>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              GitHub 계정으로 로그인하고 포트폴리오를 자동 정리하세요.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGitHubOAuth}
            className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-[#1D1D1F] dark:bg-neutral-800 py-3.5 text-sm font-bold text-white hover:bg-black dark:hover:bg-neutral-700 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            GitHub로 로그인
          </button>

          <div className="mt-5 pt-5 border-t border-neutral-100 dark:border-neutral-800">
            <p className="text-[11px] text-center text-neutral-400 dark:text-neutral-500 mb-2.5">
              다른 GitHub 계정으로 로그인하시나요?
            </p>
            <a
              href="https://github.com/logout"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 py-2.5 text-[12px] font-medium text-neutral-500 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              GitHub에서 로그아웃
            </a>
            <p className="mt-2 text-[10px] text-center text-neutral-400 dark:text-neutral-500 leading-relaxed">
              새 탭에서 GitHub 로그아웃 후 위 버튼으로 로그인하세요.
            </p>
          </div>
        </div>
      </div>

      <footer className="py-6 text-center text-xs text-neutral-400">
        © 2026 Gitfolio. All rights reserved.
      </footer>
    </div>
  );
}
