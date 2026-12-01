import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fetchRepositories, analyzeRepository } from '../utils/api.js';

function isSubActive(sub) {
  return !!(sub && new Date(sub.expiresAt) > new Date());
}

function daysRemaining(expiresAt) {
  return Math.max(0, Math.ceil((new Date(expiresAt) - new Date()) / 86400000));
}

function TicketIcon() {
  return (
    <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 9V7a1 1 0 011-1h18a1 1 0 011 1v2a2 2 0 010 4v2a1 1 0 01-1 1H3a1 1 0 01-1-1v-2a2 2 0 010-4z" />
      <line x1="9" y1="6" x2="9" y2="18" strokeDasharray="2 2" />
    </svg>
  );
}

function SortMenu({ sortOrder, onChange }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const options = [
    { id: 'desc', label: '최신순' },
    { id: 'asc', label: '과거순' },
  ];

  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: `scale(${visible ? 1 : 0.92}) translateY(${visible ? 0 : -4}px)`,
        transition: 'opacity 0.15s cubic-bezier(0.25,0.46,0.45,0.94), transform 0.15s cubic-bezier(0.25,0.46,0.45,0.94)',
        transformOrigin: 'top left',
      }}
      className="absolute left-0 top-full mt-1.5 min-w-full rounded-xl bg-white/90 dark:bg-[#2C2C2E]/90 backdrop-blur-xl ring-1 ring-black/[0.07] dark:ring-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.1)] overflow-hidden z-20"
    >
      {options.map((opt, i) => (
        <React.Fragment key={opt.id}>
          {i > 0 && <div className="h-px bg-black/[0.06] dark:bg-white/[0.06]" />}
          <button
            type="button"
            onClick={() => onChange(opt.id)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-[12px] font-medium text-neutral-900 dark:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
          >
            <span>{opt.label}</span>
            {sortOrder === opt.id && (
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}

const FORMAT_OPTIONS = [
  {
    id: '표',
    title: '표 (Table)',
    desc: '모듈별 담당 역할과 기여도 수치를 구조화된 표로 정리합니다.',
    paid: false,
  },
  {
    id: '이미지 카드',
    title: '이미지 카드 (Image Card)',
    desc: '기술 비중 차트와 핵심 지표를 시각적 요약 카드로 생성합니다.',
    paid: false,
  },
  {
    id: '요약 텍스트',
    title: '요약 텍스트 (Summary)',
    desc: '이력서 및 자기소개서에 바로 붙여넣을 수 있는 서술형 요약을 만듭니다.',
    paid: false,
  },
  {
    id: 'PDF 보고서',
    title: 'PDF 형식 보고서',
    desc: '전문적으로 디자인된 PDF 보고서를 생성합니다. 취업 포트폴리오에 바로 첨부 가능합니다.',
    paid: true,
  },
  {
    id: 'AI 맞춤',
    title: 'AI 맞춤 보고서',
    desc: '지원 직무와 회사 스타일에 맞춰 AI가 완전히 커스터마이징한 보고서를 생성합니다.',
    paid: true,
  },
];

export default function Analyze({ onAnalyzeComplete, onShowModal, githubToken, tickets = { pdf: 0, ai: 0, sub: null }, onUseTicket }) {
  const [repositories, setRepositories] = useState([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [selectedRepoId, setSelectedRepoId] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState('표');
  const [customFocus, setCustomFocus] = useState('');
  const [companyTrait, setCompanyTrait] = useState('');
  const [targetDirection, setTargetDirection] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayRepos = useMemo(() => {
    let result = [...repositories];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.language?.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      const cmp = b.updatedAt.localeCompare(a.updatedAt);
      return sortOrder === 'desc' ? cmp : -cmp;
    });
    return result;
  }, [repositories, searchQuery, sortOrder]);

  useEffect(() => {
    if (isAnalyzing) {
      setOverlayVisible(true);
      setAnalyzeProgress(0);
      const id = setInterval(() => {
        setAnalyzeProgress((prev) => {
          if (prev < 25) return prev + 2.5;
          if (prev < 55) return prev + 1.0;
          if (prev < 80) return prev + 0.4;
          if (prev < 93) return prev + 0.12;
          return prev;
        });
      }, 120);
      return () => clearInterval(id);
    } else {
      setAnalyzeProgress(100);
      const tid = setTimeout(() => {
        setOverlayVisible(false);
        setAnalyzeProgress(0);
      }, 500);
      return () => clearTimeout(tid);
    }
  }, [isAnalyzing]);

  useEffect(() => {
    if (!githubToken) return;
    setReposLoading(true);
    fetchRepositories(githubToken)
      .then((repos) => {
        setRepositories(repos);
      })
      .catch(() => {
        onShowModal({
          title: '레포지토리 조회 실패',
          message: 'GitHub 레포지토리 목록을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.',
        });
      })
      .finally(() => setReposLoading(false));
  }, [githubToken]);

  const selectedRepo = repositories.find((r) => r.id === selectedRepoId);

  const handleRunAnalyze = () => {
    if (!selectedRepo) {
      onShowModal({ title: '레포지토리 선택', message: '정리할 레포지토리를 먼저 선택해주세요.' });
      return;
    }
    const selectedOpt = FORMAT_OPTIONS.find((o) => o.id === selectedFormat);
    if (selectedOpt?.paid) {
      const subActive = isSubActive(tickets.sub);
      const hasCredit = selectedFormat === 'PDF 보고서' ? tickets.pdf > 0 : tickets.ai > 0;
      if (!subActive && !hasCredit) {
        onShowModal({ title: '이용권이 필요합니다', message: '마켓에서 이용권을 구매하시면 이 기능을 사용할 수 있습니다.' });
        return;
      }
    }
    // 유료 포맷은 백엔드 호환 포맷으로 매핑
    const backendFormat =
      selectedFormat === 'PDF 보고서' ? '표'
      : selectedFormat === 'AI 맞춤' ? '요약 텍스트'
      : selectedFormat;

    setIsAnalyzing(true);
    analyzeRepository(githubToken, {
      owner: selectedRepo.owner,
      repo: selectedRepo.name,
      format: backendFormat,
      customFocus: customFocus.trim(),
      companyTrait: companyTrait.trim(),
      targetDirection: targetDirection.trim(),
    })
      .then((report) => {
        setIsAnalyzing(false);
        if (selectedOpt?.paid) onUseTicket?.(selectedFormat);
        onAnalyzeComplete({ ...report, format: selectedFormat });
      })
      .catch(() => {
        setIsAnalyzing(false);
        onShowModal({ title: '분석 오류', message: '레포지토리 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' });
      });
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] py-14 px-4 sm:px-8 transition-colors">
      <div className="max-w-5xl mx-auto">

        <div className="mb-10">
          <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-2">Analysis</p>
          <h1 className="text-[1.75rem] font-semibold tracking-tight text-neutral-900 dark:text-white leading-tight">
            레포지토리 분석하기
          </h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            포트폴리오로 정리할 GitHub 레포지토리와 출력 형식을 선택하세요.
          </p>

          {/* 이용권 현황 배지 */}
          {(isSubActive(tickets.sub) || tickets.pdf > 0 || tickets.ai > 0) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {isSubActive(tickets.sub) && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 ring-1 ring-blue-100 dark:ring-blue-900/50">
                  <TicketIcon />
                  {tickets.sub.label} · {daysRemaining(tickets.sub.expiresAt)}일 남음
                </span>
              )}
              {tickets.pdf > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 ring-1 ring-neutral-200 dark:ring-neutral-700">
                  <TicketIcon />
                  PDF 보고서 {tickets.pdf}회 남음
                </span>
              )}
              {tickets.ai > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 ring-1 ring-neutral-200 dark:ring-neutral-700">
                  <TicketIcon />
                  AI 맞춤 {tickets.ai}회 남음
                </span>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5 items-start">

          {/* 좌측 — 레포지토리 선택 */}
          <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
            <div className="px-6 py-4 flex items-center justify-between border-b border-black/[0.05] dark:border-white/[0.05]">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-neutral-400">01</span>
                <h2 className="text-[13px] font-semibold text-neutral-900 dark:text-white">대상 레포지토리</h2>
              </div>
              <span className="text-[11px] text-neutral-400">
                {reposLoading ? '불러오는 중…' : `${repositories.length}개 연동됨`}
              </span>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 mb-5">
                <div ref={sortRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setSortOpen((p) => !p)}
                    className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[12px] font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                  >
                    {sortOrder === 'desc' ? '최신순' : '과거순'}
                    <svg
                      className={`w-3 h-3 text-neutral-400 transition-transform duration-150 ${sortOpen ? 'rotate-180' : ''}`}
                      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      strokeLinecap="round" strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {sortOpen && (
                    <SortMenu
                      sortOrder={sortOrder}
                      onChange={(val) => { setSortOrder(val); setSortOpen(false); }}
                    />
                  )}
                </div>

                <div className="relative flex-1">
                  <svg
                    className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                    strokeLinecap="round" strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="이름, 언어 검색"
                    className="w-full h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800/90 pl-9 pr-3 text-[12px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                  />
                </div>
              </div>

              {reposLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-[72px] rounded-xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
                  ))}
                </div>
              ) : displayRepos.length === 0 ? (
                <div className="py-12 text-center text-sm text-neutral-400">
                  {searchQuery ? `"${searchQuery}"에 일치하는 레포지토리가 없습니다.` : '연동된 레포지토리가 없습니다.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {displayRepos.map((repo) => {
                    const active = repo.id === selectedRepoId;
                    return (
                      <button
                        key={repo.id}
                        type="button"
                        onClick={() => setSelectedRepoId(repo.id === selectedRepoId ? null : repo.id)}
                        className={`text-left p-4 rounded-xl transition-all ${
                          active
                            ? 'border-2 border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800/60'
                            : 'border border-black/[0.07] dark:border-white/[0.07] hover:border-neutral-300 dark:hover:border-neutral-600'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-[13px] leading-tight text-neutral-900 dark:text-white">
                            {repo.name}
                          </span>
                          <span className="text-[11px] shrink-0 mt-0.5 text-neutral-400">
                            {repo.updatedAt}
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] leading-relaxed line-clamp-1 text-neutral-500 dark:text-neutral-400">
                          {repo.description || '—'}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-neutral-400">
                          <span>{repo.language || '—'}</span>
                          {repo.commits != null && <span>{repo.commits} commits</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 우측 — 정리 방식 + 버튼 (sticky) */}
          <div
            className="sticky top-[5rem] space-y-3 transition-all duration-300 max-h-[calc(100vh-6rem)] overflow-y-auto scroll-smooth no-scrollbar pr-0.5"
            style={{
              opacity: selectedRepoId ? 1 : 0,
              transform: selectedRepoId ? 'translateY(0)' : 'translateY(10px)',
              pointerEvents: selectedRepoId ? 'auto' : 'none',
              scrollbarWidth: 'none',
            }}
          >
            <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
              <div className="px-5 py-4 flex items-center gap-3 border-b border-black/[0.05] dark:border-white/[0.05]">
                <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-neutral-400">02</span>
                <h2 className="text-[13px] font-semibold text-neutral-900 dark:text-white">정리 방식</h2>
              </div>

              <div className="p-4 space-y-2">
                {FORMAT_OPTIONS.map((opt) => {
                  const active = selectedFormat === opt.id;

                  if (opt.paid) {
                    const subActive = isSubActive(tickets.sub);
                    const creditCount = opt.id === 'PDF 보고서' ? tickets.pdf : tickets.ai;
                    const hasAccess = subActive || creditCount > 0;

                    if (hasAccess) {
                      const badgeText = subActive ? '기간권' : `${creditCount}회 남음`;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedFormat(opt.id)}
                          className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all ${
                            active
                              ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white'
                              : 'border-black/[0.07] dark:border-white/[0.07] hover:border-neutral-300 dark:hover:border-neutral-600'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <p className={`text-[13px] font-semibold leading-tight ${active ? 'text-white dark:text-neutral-900' : 'text-neutral-900 dark:text-white'}`}>
                              {opt.title}
                            </p>
                            <span className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              active
                                ? 'bg-white/20 text-white dark:bg-black/20 dark:text-neutral-900'
                                : subActive
                                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                            }`}>
                              <TicketIcon />
                              {badgeText}
                            </span>
                          </div>
                          <p className={`text-[11px] leading-relaxed ${active ? 'text-white/60 dark:text-neutral-500' : 'text-neutral-500 dark:text-neutral-400'}`}>
                            {opt.desc}
                          </p>
                        </button>
                      );
                    }

                    // 이용권 없음 - 기존 amber 스타일
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedFormat(opt.id)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all ${
                          active
                            ? 'border-amber-500 bg-amber-500'
                            : 'border-amber-200 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/20 hover:border-amber-400 dark:hover:border-amber-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className={`text-[13px] font-semibold leading-tight ${active ? 'text-white' : 'text-neutral-900 dark:text-white'}`}>
                            {opt.title}
                          </p>
                          <span className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400'
                          }`}>
                            이용권 필요
                          </span>
                        </div>
                        <p className={`text-[11px] leading-relaxed ${active ? 'text-white/70' : 'text-neutral-500 dark:text-neutral-400'}`}>
                          {opt.desc}
                        </p>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedFormat(opt.id)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all ${
                        active
                          ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white'
                          : 'border-black/[0.07] dark:border-white/[0.07] hover:border-neutral-300 dark:hover:border-neutral-600'
                      }`}
                    >
                      <p className={`text-[13px] font-semibold leading-tight ${active ? 'text-white dark:text-neutral-900' : 'text-neutral-900 dark:text-white'}`}>
                        {opt.title}
                      </p>
                      <p className={`mt-1 text-[11px] leading-relaxed ${active ? 'text-white/60 dark:text-neutral-500' : 'text-neutral-500 dark:text-neutral-400'}`}>
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="px-4 pb-4 space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">
                    강조 파트 — 선택
                  </label>
                  <input
                    type="text"
                    value={customFocus}
                    onChange={(e) => setCustomFocus(e.target.value)}
                    placeholder="예: 상태 관리, 지도 API 최적화"
                    className="w-full rounded-xl bg-neutral-100 dark:bg-neutral-800/90 px-3.5 py-2.5 text-[12px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">
                    기업 특성 — 선택
                  </label>
                  <input
                    type="text"
                    value={companyTrait}
                    onChange={(e) => setCompanyTrait(e.target.value)}
                    placeholder="예: 핀테크 스타트업, 사용자 경험 중심"
                    className="w-full rounded-xl bg-neutral-100 dark:bg-neutral-800/90 px-3.5 py-2.5 text-[12px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">
                    추구하는 방향 — 선택
                  </label>
                  <input
                    type="text"
                    value={targetDirection}
                    onChange={(e) => setTargetDirection(e.target.value)}
                    placeholder="예: 성능 최적화 역량 강조, 협업 경험 부각"
                    className="w-full rounded-xl bg-neutral-100 dark:bg-neutral-800/90 px-3.5 py-2.5 text-[12px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isAnalyzing || reposLoading}
              onClick={handleRunAnalyze}
              className="w-full rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 py-3.5 text-sm font-semibold tracking-tight hover:opacity-85 disabled:opacity-40 transition-opacity"
            >
              {isAnalyzing ? '분석 중…' : '내 레포지토리 분석하기'}
            </button>
          </div>

        </div>
      </div>

      {/* 분석 중 오버레이 */}
      {overlayVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/[0.18] dark:bg-black/[0.40] backdrop-blur-[4px]">
          <div className="w-[420px] max-w-[90vw] rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.07] dark:ring-white/[0.07] shadow-[0_24px_64px_rgba(0,0,0,0.14)] px-8 py-8">
            <div className="mb-7">
              <p className="text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-white">
                레포지토리 분석 중
              </p>
              <p className="mt-1.5 text-[12px] text-neutral-500 dark:text-neutral-400 h-4">
                {analyzeProgress < 25 && 'GitHub 데이터 수집 중…'}
                {analyzeProgress >= 25 && analyzeProgress < 55 && '커밋 이력 및 언어 비중 분석 중…'}
                {analyzeProgress >= 55 && analyzeProgress < 82 && 'Claude AI가 포트폴리오를 작성 중…'}
                {analyzeProgress >= 82 && analyzeProgress < 100 && '결과를 정리하는 중…'}
                {analyzeProgress >= 100 && '완료!'}
              </p>
            </div>

            <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-neutral-900 dark:bg-white transition-all duration-300 ease-out"
                style={{ width: `${analyzeProgress}%` }}
              />
            </div>
            <div className="mt-2.5 flex justify-end">
              <span className="text-[11px] font-semibold tabular-nums text-neutral-400">
                {Math.min(100, Math.round(analyzeProgress))}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
