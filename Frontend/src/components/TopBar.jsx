import React from 'react';
import Profile from './Profile.jsx';

const NAV_ITEMS = [
  { id: 'analyze', label: '분석하기' },
  { id: 'result', label: '분석결과' },
  { id: 'history', label: '내역' },
  { id: 'mypage', label: '마이페이지' },
];

function subDaysLeft(sub) {
  if (!sub) return 0;
  return Math.max(0, Math.ceil((new Date(sub.expiresAt) - new Date()) / 86400000));
}

export default function TopBar({
  activeTab,
  onSelectTab,
  darkMode,
  onToggleDarkMode,
  user,
  onLogin,
  onLogout,
  tickets = { pdf: 0, ai: 0, sub: null },
}) {
  const daysLeft = subDaysLeft(tickets.sub);
  const subActive = daysLeft > 0;
  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 dark:bg-[#111111]/85 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800">
      <div className="relative w-full px-6 sm:px-10 h-14 flex items-center justify-between">
        {/* 좌측 끝 로고 */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="text-xl font-extrabold tracking-tight text-neutral-900 dark:text-white hover:opacity-80 transition-opacity shrink-0"
        >
          Gitfolio
        </button>

        {/* 중앙 고정 네비게이션 탭 */}
        <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-6 sm:gap-10">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`text-sm transition-colors whitespace-nowrap ${
                  isActive
                    ? 'font-bold text-neutral-900 dark:text-white'
                    : 'font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* 우측 끝 */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* 이용권 현황 — 로그인 시에만 */}
          {user && (subActive || tickets.pdf > 0 || tickets.ai > 0) && (
            <div className="flex items-center gap-1 text-[11px] font-semibold">
              {subActive && (
                <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 ring-1 ring-blue-100 dark:ring-blue-900/50 whitespace-nowrap">
                  {daysLeft}일
                </span>
              )}
              {tickets.pdf > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                  PDF {tickets.pdf}
                </span>
              )}
              {tickets.ai > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                  AI {tickets.ai}
                </span>
              )}
            </div>
          )}

          {/* 마켓 버튼 — 로그인 시에만 */}
          {user && (
            <button
              type="button"
              onClick={() => onSelectTab('market')}
              className={`p-2 rounded-full transition-colors ${
                activeTab === 'market'
                  ? 'text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800'
                  : 'text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
              aria-label="마켓"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </button>
          )}

          {/* 다크모드 */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 rounded-full text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label="테마 전환"
          >
            {darkMode ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          {/* 프로필 or 로그인 버튼 */}
          {user ? (
            <Profile
              user={user}
              onNavigate={onSelectTab}
              onLogout={onLogout}
            />
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="flex items-center gap-1.5 px-4 h-8 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-[13px] font-semibold hover:opacity-80 transition-opacity"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              로그인
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
