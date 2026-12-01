import React, { useEffect, useState } from 'react';
import TopBar from './components/TopBar.jsx';
import Modal from './components/Modal.jsx';
import Footer from './components/Footer.jsx';
import { DemoBanner } from './components/DemoNotice.jsx';
import Home from './pages/Home.jsx';
import Analyze from './pages/Analyze.jsx';
import Result from './pages/Result.jsx';
import History from './pages/History.jsx';
import MyPage from './pages/MyPage.jsx';
import Market from './pages/Market.jsx';
import { fetchMe, revokeToken } from './utils/api.js';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(null);
  const [githubToken, setGithubToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [history, setHistory] = useState([]);
  const [latestReport, setLatestReport] = useState(null);
  const [modal, setModal] = useState(null);
  const [tickets, setTickets] = useState({ pdf: 0, ai: 0, sub: null });
  const [savedCards, setSavedCards] = useState([]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // OAuth 콜백 처리 및 저장된 토큰으로 자동 로그인
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    const storedToken = localStorage.getItem('github_token');
    const tokenToUse = urlToken || storedToken;

    if (!tokenToUse) return;

    if (urlToken) {
      window.history.replaceState({}, '', '/');
    }

    setAuthLoading(true);
    fetchMe(tokenToUse)
      .then((userInfo) => {
        const uid = userInfo.id;
        const savedHistory = JSON.parse(localStorage.getItem(`gitfolio_history_${uid}`) || '[]');
        const profileOverrides = JSON.parse(localStorage.getItem(`gitfolio_profile_${uid}`) || '{}');
        const savedTickets = JSON.parse(localStorage.getItem(`gitfolio_tickets_${uid}`) || '{}');
        const savedCardsData = JSON.parse(localStorage.getItem(`gitfolio_cards_${uid}`) || '[]');

        setGithubToken(tokenToUse);
        localStorage.setItem('github_token', tokenToUse);
        setUser({ ...userInfo, ...profileOverrides });
        setHistory(savedHistory);
        setLatestReport(savedHistory[0] || null);
        setTickets({ pdf: 0, ai: 0, sub: null, ...savedTickets });
        setSavedCards(savedCardsData);
        setActiveTab('home');
      })
      .catch(() => {
        localStorage.removeItem('github_token');
      })
      .finally(() => setAuthLoading(false));
  }, []);

  // 히스토리 변경 시 localStorage에 자동 저장
  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`gitfolio_history_${user.id}`, JSON.stringify(history));
  }, [history, user?.id]);

  // 티켓 변경 시 localStorage에 자동 저장
  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`gitfolio_tickets_${user.id}`, JSON.stringify(tickets));
  }, [tickets, user?.id]);

  // 카드 변경 시 localStorage에 자동 저장
  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`gitfolio_cards_${user.id}`, JSON.stringify(savedCards));
  }, [savedCards, user?.id]);

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    const overrides = { name: updatedUser.name, bio: updatedUser.bio };
    localStorage.setItem(`gitfolio_profile_${updatedUser.id}`, JSON.stringify(overrides));
  };

  const handleGrantTicket = (grant) => {
    if (!grant) return;
    setTickets((prev) => {
      if (grant.type === 'pdf') return { ...prev, pdf: prev.pdf + grant.count };
      if (grant.type === 'ai') return { ...prev, ai: prev.ai + grant.count };
      if (grant.type === 'bundle') return { ...prev, pdf: prev.pdf + grant.pdf, ai: prev.ai + grant.ai };
      if (grant.type === 'sub') {
        const expiresAt = new Date(Date.now() + grant.days * 24 * 60 * 60 * 1000).toISOString();
        return { ...prev, sub: { label: grant.label, expiresAt } };
      }
      return prev;
    });
  };

  const handleUseTicket = (format) => {
    setTickets((prev) => {
      const subActive = prev.sub && new Date(prev.sub.expiresAt) > new Date();
      if (subActive) return prev;
      if (format === 'PDF 보고서') return { ...prev, pdf: Math.max(0, prev.pdf - 1) };
      if (format === 'AI 맞춤') return { ...prev, ai: Math.max(0, prev.ai - 1) };
      return prev;
    });
  };

  const handleSaveCard = (card) => setSavedCards((prev) => [...prev, card]);
  const handleDeleteCard = (id) => setSavedCards((prev) => prev.filter((c) => c.id !== id));

  const handleLogout = () => {
    if (githubToken) revokeToken(githubToken);
    if (user) localStorage.removeItem(`gitfolio_cards_${user.id}`);
    setUser(null);
    setGithubToken(null);
    setHistory([]);
    setLatestReport(null);
    setTickets({ pdf: 0, ai: 0, sub: null });
    setSavedCards([]);
    localStorage.removeItem('github_token');
    setActiveTab('home');
  };

  const handleAnalyzeComplete = (newReport) => {
    setHistory((prev) => [newReport, ...prev]);
    setLatestReport(newReport);
    setActiveTab('result');
  };

  const handleViewReportFromHistory = (item) => {
    setLatestReport(item);
    setActiveTab('result');
  };

  const handleDeleteHistoryItem = (id) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      if (latestReport && latestReport.id === id) {
        setLatestReport(updated[0] || null);
      }
      return updated;
    });
  };

  const handleWithdrawComplete = () => {
    if (githubToken) revokeToken(githubToken);
    if (user) {
      localStorage.removeItem(`gitfolio_history_${user.id}`);
      localStorage.removeItem(`gitfolio_profile_${user.id}`);
      localStorage.removeItem(`gitfolio_tickets_${user.id}`);
      localStorage.removeItem(`gitfolio_cards_${user.id}`);
    }
    setUser(null);
    setGithubToken(null);
    setHistory([]);
    setLatestReport(null);
    setTickets({ pdf: 0, ai: 0, sub: null });
    setSavedCards([]);
    localStorage.removeItem('github_token');
    setActiveTab('home');
    setTimeout(() => {
      setModal({
        title: '탈퇴 신청 접수 완료',
        message: '30일의 유예 기간이 적용되었습니다. 이용해주셔서 감사합니다.',
      });
    }, 100);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] flex items-center justify-center">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">GitHub 계정 확인 중...</p>
      </div>
    );
  }

  const handleLogin = () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
    window.location.href = `${apiUrl}/auth/github`;
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] text-neutral-900 dark:text-white">
        <DemoBanner />
        <TopBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          user={null}
          onLogin={handleLogin}
          onLogout={() => {}}
          tickets={{ pdf: 0, ai: 0, sub: null }}
        />
        <main className="w-full">
          {activeTab === 'home' ? (
            <Home onStart={handleLogin} />
          ) : (
            <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4">
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto mb-5">
                  <svg className="w-6 h-6 text-neutral-400 dark:text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <p className="text-[17px] font-semibold text-neutral-900 dark:text-white mb-2">
                  로그인 후 이용할 수 있습니다.
                </p>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
                  GitHub 계정으로 로그인하고 포트폴리오를 시작하세요.
                </p>
                <button
                  type="button"
                  onClick={handleLogin}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-semibold hover:opacity-80 transition-opacity"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  GitHub로 로그인
                </button>
              </div>
            </div>
          )}
        </main>
        <Footer />
        <Modal modal={modal} onClose={() => setModal(null)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] text-neutral-900 dark:text-white">
      <DemoBanner />
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        user={user}
        onLogin={() => {}}
        onLogout={handleLogout}
        tickets={tickets}
      />

      <main className="w-full">
        {activeTab === 'home' && <Home onStart={() => setActiveTab('analyze')} />}

        {activeTab === 'analyze' && (
          <Analyze
            onAnalyzeComplete={handleAnalyzeComplete}
            onShowModal={setModal}
            githubToken={githubToken}
            tickets={tickets}
            onUseTicket={handleUseTicket}
          />
        )}

        {activeTab === 'result' && (
          <Result
            report={latestReport}
            onGoAnalyze={() => setActiveTab('analyze')}
            onGoHistory={() => setActiveTab('history')}
            onShowModal={setModal}
          />
        )}

        {activeTab === 'history' && (
          <History
            history={history}
            onViewReport={handleViewReportFromHistory}
            onDeleteItem={handleDeleteHistoryItem}
            onShowModal={setModal}
          />
        )}

        {activeTab === 'mypage' && (
          <MyPage
            user={user}
            history={history}
            onUpdateUser={handleUpdateUser}
            onWithdrawComplete={handleWithdrawComplete}
            onShowModal={setModal}
            savedCards={savedCards}
            onSaveCard={handleSaveCard}
            onDeleteCard={handleDeleteCard}
          />
        )}

        {activeTab === 'market' && (
          <Market
            onShowModal={setModal}
            onGrantTicket={handleGrantTicket}
            savedCards={savedCards}
          />
        )}
      </main>

      <Footer />
      <Modal modal={modal} onClose={() => setModal(null)} />
    </div>
  );
}
