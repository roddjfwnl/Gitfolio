import React, { useMemo, useState } from 'react';

const ITEMS_PER_PAGE = 4;
const REQUIRED_PHRASE = '해당 레포지토리 정리 내역을 삭제하는 것에 동의합니다';
const FORMAT_OPTIONS = ['전체', '표', '이미지 카드', '요약 텍스트', 'PDF 보고서', 'AI 맞춤'];

function formatDateDots(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 6);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`;
}

function dateToComparable(str) {
  const digits = str.replace(/\D/g, '');
  if (digits.length !== 6) return null;
  return Number(digits);
}

export default function History({ history, onViewReport, onDeleteItem, onShowModal }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterOpen, setFilterOpen] = useState(false);
  const [formatFilter, setFormatFilter] = useState('전체');
  const [projectFilter, setProjectFilter] = useState('전체');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [confirmInputText, setConfirmInputText] = useState('');

  const projectOptions = useMemo(() => {
    const names = Array.from(new Set(history.map((item) => item.repoName)));
    return ['전체', ...names];
  }, [history]);

  const filteredAndSorted = useMemo(() => {
    const startNum = dateToComparable(startDate);
    const endNum = dateToComparable(endDate);
    return history
      .filter((item) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchRepo = item.repoName.toLowerCase().includes(q);
          const matchSummary = item.summary.toLowerCase().includes(q);
          const matchTech = item.techStack.some((t) => t.toLowerCase().includes(q));
          if (!matchRepo && !matchSummary && !matchTech) return false;
        }
        if (formatFilter !== '전체' && item.format !== formatFilter) return false;
        if (projectFilter !== '전체' && item.repoName !== projectFilter) return false;
        const itemDateNum = dateToComparable(item.date);
        if (startNum !== null && itemDateNum !== null && itemDateNum < startNum) return false;
        if (endNum !== null && itemDateNum !== null && itemDateNum > endNum) return false;
        return true;
      })
      .sort((a, b) => {
        const numA = dateToComparable(a.date) || 0;
        const numB = dateToComparable(b.date) || 0;
        if (numA !== numB) return sortOrder === 'desc' ? numB - numA : numA - numB;
        return sortOrder === 'desc' ? b.id - a.id : a.id - b.id;
      });
  }, [history, searchQuery, sortOrder, formatFilter, projectFilter, startDate, endDate]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredAndSorted.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const activeFilterCount = [
    formatFilter !== '전체',
    projectFilter !== '전체',
    !!(startDate || endDate),
  ].filter(Boolean).length;

  const handleResetFilters = () => {
    setFormatFilter('전체');
    setProjectFilter('전체');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleOpenDeleteBox = (id) => {
    if (deleteTargetId === id) {
      setDeleteTargetId(null);
      setConfirmInputText('');
    } else {
      setDeleteTargetId(id);
      setConfirmInputText('');
    }
  };

  const handleProceedDelete = (item) => {
    if (confirmInputText.trim() !== REQUIRED_PHRASE) {
      onShowModal({
        title: '문구 확인 필요',
        message: `아래 문구를 정확히 입력해야 삭제할 수 있습니다.\n"${REQUIRED_PHRASE}"`,
      });
      return;
    }
    onShowModal({
      title: '삭제 확인',
      message: '삭제하는데 동의하십니까?',
      type: 'confirm',
      onConfirm: () => {
        onDeleteItem(item.id);
        setDeleteTargetId(null);
        setConfirmInputText('');
        setTimeout(() => {
          onShowModal({ title: '삭제 완료', message: '최종삭제되었습니다.' });
        }, 120);
      },
    });
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] py-14 px-4 sm:px-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* 헤더 */}
        <div>
          <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-1.5">History</p>
          <h1 className="text-[1.75rem] font-semibold tracking-tight text-neutral-900 dark:text-white leading-tight">
            생성 내역
          </h1>
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
            총 {filteredAndSorted.length}건
          </p>
        </div>

        {/* 검색 + 컨트롤 */}
        <div className="space-y-2.5">

          {/* 검색 / 정렬 / 필터 행 */}
          <div className="flex items-center gap-2">
            {/* 검색창 */}
            <div className="relative flex-1">
              <svg
                className="w-3.5 h-3.5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder="프로젝트명, 기술 스택, 요약 내용 검색"
                className="w-full h-10 rounded-xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] pl-10 pr-4 text-[13px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition shadow-sm"
              />
            </div>

            {/* 정렬 세그먼트 컨트롤 */}
            <div className="flex h-10 rounded-xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] p-1 gap-0.5 shadow-sm shrink-0">
              {[{ id: 'desc', label: '최신순' }, { id: 'asc', label: '과거순' }].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => { setSortOrder((prev) => prev === 'desc' ? 'asc' : 'desc'); setCurrentPage(1); }}
                  className={`px-3 h-full rounded-lg text-[12px] font-semibold transition-all ${
                    sortOrder === opt.id
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* 필터 버튼 */}
            <button
              type="button"
              onClick={() => setFilterOpen((p) => !p)}
              className={`relative h-10 w-10 rounded-xl flex items-center justify-center transition-all shadow-sm shrink-0 ${
                filterOpen || activeFilterCount > 0
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                  : 'bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="7" y1="12" x2="17" y2="12" />
                <line x1="10" y1="18" x2="14" y2="18" />
              </svg>
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* 활성 필터 칩 — 필터 패널 닫혔을 때만 표시 */}
          {activeFilterCount > 0 && !filterOpen && (
            <div className="flex flex-wrap gap-1.5">
              {formatFilter !== '전체' && (
                <button
                  type="button"
                  onClick={() => { setFormatFilter('전체'); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 h-7 pl-3 pr-2 rounded-full text-[11px] font-semibold bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-75 transition-opacity"
                >
                  {formatFilter}
                  <svg className="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
              {projectFilter !== '전체' && (
                <button
                  type="button"
                  onClick={() => { setProjectFilter('전체'); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 h-7 pl-3 pr-2 rounded-full text-[11px] font-semibold bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-75 transition-opacity"
                >
                  {projectFilter}
                  <svg className="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
              {(startDate || endDate) && (
                <button
                  type="button"
                  onClick={() => { setStartDate(''); setEndDate(''); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 h-7 pl-3 pr-2 rounded-full text-[11px] font-semibold bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-75 transition-opacity"
                >
                  {startDate || '—'} ~ {endDate || '—'}
                  <svg className="w-3 h-3 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* 필터 패널 */}
          {filterOpen && (
            <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden shadow-sm">
              <div className="p-5 space-y-5">

                {/* 파일 형식 */}
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-3">파일 형식</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FORMAT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => { setFormatFilter(opt); setCurrentPage(1); }}
                        className={`h-8 px-4 rounded-full text-[12px] font-semibold transition-all ${
                          formatFilter === opt
                            ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 프로젝트 */}
                {projectOptions.length > 2 && (
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-3">프로젝트</p>
                    <div className="flex flex-wrap gap-1.5">
                      {projectOptions.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => { setProjectFilter(opt); setCurrentPage(1); }}
                          className={`h-8 px-4 rounded-full text-[12px] font-semibold transition-all ${
                            projectFilter === opt
                              ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 기간 */}
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-3">기간 (YY.MM.DD)</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={startDate}
                      onChange={(e) => { setStartDate(formatDateDots(e.target.value)); setCurrentPage(1); }}
                      placeholder="00.00.00"
                      className="w-28 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 px-3 text-[12px] font-medium text-center text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                    />
                    <span className="text-[12px] text-neutral-400 select-none">—</span>
                    <input
                      type="text"
                      value={endDate}
                      onChange={(e) => { setEndDate(formatDateDots(e.target.value)); setCurrentPage(1); }}
                      placeholder="00.00.00"
                      className="w-28 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 px-3 text-[12px] font-medium text-center text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                    />
                    <div className="flex-1" />
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="h-9 px-4 rounded-xl text-[12px] font-semibold text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      초기화
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* 리스트 */}
        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden divide-y divide-black/[0.04] dark:divide-white/[0.04]">
          {paginatedItems.length === 0 ? (
            <div className="py-16 text-center text-sm text-neutral-400">
              조건에 일치하는 생성 내역이 없습니다.
            </div>
          ) : (
            paginatedItems.map((item) => {
              const isDeleting = deleteTargetId === item.id;
              return (
                <div key={item.id} className="px-6 py-5 sm:px-7 sm:py-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-white">
                          {item.repoName}
                        </span>
                        <span className="inline-flex h-5 items-center px-2 rounded-md text-[11px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400">
                          {item.format}
                        </span>
                        <span className="text-[11px] text-neutral-400">{item.date}</span>
                      </div>
                      <p className="text-[13px] text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {item.techStack.map((tech) => (
                          <span key={tech} className="text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                            #{tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-start shrink-0">
                      <button
                        type="button"
                        onClick={() => onViewReport(item)}
                        className="h-8 px-4 rounded-full text-[12px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                      >
                        보고서 보기
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDeleteBox(item.id)}
                        className={`h-8 px-4 rounded-full text-[12px] font-medium transition-colors ${
                          isDeleting
                            ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                            : 'text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40'
                        }`}
                      >
                        {isDeleting ? '취소' : '삭제'}
                      </button>
                    </div>
                  </div>

                  {isDeleting && (
                    <div className="mt-4 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 ring-1 ring-red-200 dark:ring-red-900/40 space-y-3">
                      <p className="text-[12px] text-neutral-600 dark:text-neutral-400">
                        삭제하려면 아래 문구를 정확히 입력하세요.
                      </p>
                      <p className="text-[12px] font-semibold text-red-600 dark:text-red-400 select-all">
                        {REQUIRED_PHRASE}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={confirmInputText}
                          onChange={(e) => setConfirmInputText(e.target.value)}
                          placeholder="위 문구를 그대로 입력하세요"
                          className="flex-1 h-9 rounded-lg bg-white dark:bg-neutral-900 px-3 text-[12px] text-neutral-900 dark:text-white ring-1 ring-black/[0.08] dark:ring-white/[0.08] focus:outline-none focus:ring-red-300 dark:focus:ring-red-800 transition"
                        />
                        <button
                          type="button"
                          onClick={() => handleProceedDelete(item)}
                          className="h-9 px-5 rounded-lg text-[12px] font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors"
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* 페이지네이션 */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-white dark:hover:bg-neutral-800 disabled:opacity-30 transition-colors"
              aria-label="이전 페이지"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => {
              const active = page === safePage;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-full text-[12px] font-semibold transition-colors ${
                    active
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                      : 'text-neutral-500 dark:text-neutral-400 hover:bg-white dark:hover:bg-neutral-800'
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-white dark:hover:bg-neutral-800 disabled:opacity-30 transition-colors"
              aria-label="다음 페이지"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
