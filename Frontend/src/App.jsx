import React, { useEffect, useState } from 'react';
import TopBar from './components/TopBar.jsx';
import Modal from './components/Modal.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Analyze from './pages/Analyze.jsx';
import Result from './pages/Result.jsx';
import History from './pages/History.jsx';
import MyPage from './pages/MyPage.jsx';
import Market from './pages/Market.jsx';
import { fetchMe } from './utils/api.js';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(null);
  const [githubToken, setGithubToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [history, setHistory] = useState([]);
  const [latestReport, setLatestReport] = useState(null);
  const [modal, setModal] = useState(null);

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

        setGithubToken(tokenToUse);
        localStorage.setItem('github_token', tokenToUse);
        setUser({ ...userInfo, ...profileOverrides });
        setHistory(savedHistory);
        setLatestReport(savedHistory[0] || null);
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

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    const overrides = { name: updatedUser.name, bio: updatedUser.bio };
    localStorage.setItem(`gitfolio_profile_${updatedUser.id}`, JSON.stringify(overrides));
  };

  const handleLogout = () => {
    setUser(null);
    setGithubToken(null);
    setHistory([]);
    setLatestReport(null);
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
    if (user) {
      localStorage.removeItem(`gitfolio_history_${user.id}`);
      localStorage.removeItem(`gitfolio_profile_${user.id}`);
    }
    setUser(null);
    setGithubToken(null);
    setHistory([]);
    setLatestReport(null);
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

  if (!user) {
    return (
      <>
        <Login
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        />
        <Modal modal={modal} onClose={() => setModal(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] text-neutral-900 dark:text-white">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        user={user}
        onLogout={handleLogout}
      />

      <main className="w-full">
        {activeTab === 'home' && <Home onStart={() => setActiveTab('analyze')} />}

        {activeTab === 'analyze' && (
          <Analyze
            onAnalyzeComplete={handleAnalyzeComplete}
            onShowModal={setModal}
            githubToken={githubToken}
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
          />
        )}

        {activeTab === 'market' && (
          <Market onShowModal={setModal} />
        )}
      </main>

      <Modal modal={modal} onClose={() => setModal(null)} />
    </div>
  );
}
