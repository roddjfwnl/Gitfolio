import React, { useMemo, useState } from 'react';

const ITEMS_PER_PAGE = 4;
const REQUIRED_PHRASE = '해당 레포지토리 정리 내역을 삭제하는 것에 동의합니다';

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

  const hasActiveFilters =
    formatFilter !== '전체' || projectFilter !== '전체' || startDate || endDate;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] py-14 px-4 sm:px-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* 헤더 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-1.5">History</p>
            <h1 className="text-[1.75rem] font-semibold tracking-tight text-neutral-900 dark:text-white leading-tight">
              생성 내역
            </h1>
            <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
              총 {filteredAndSorted.length}건
            </p>
          </div>
        </div>

        {/* 검색 + 컨트롤 */}
        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
          <div className="p-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              {/* 검색창 */}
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
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  placeholder="프로젝트명, 기술 스택, 요약 내용 검색"
                  className="w-full h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800/90 pl-9 pr-3 text-[12px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                />
              </div>

              <div className="flex items-center gap-2">
                {/* 정렬 토글 */}
                <div className="flex h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                  {[{ id: 'desc', label: '최신순' }, { id: 'asc', label: '과거순' }].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => { setSortOrder(opt.id); setCurrentPage(1); }}
                      className={`px-3.5 text-[12px] font-medium transition-colors ${
                        sortOrder === opt.id
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* 필터 토글 */}
                <button
                  type="button"
                  onClick={() => setFilterOpen((p) => !p)}
                  className={`h-9 px-3.5 rounded-lg text-[12px] font-medium transition-colors flex items-center gap-1.5 ${
                    filterOpen || hasActiveFilters
                      ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                  }`}
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="4" y1="6" x2="20" y2="6" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                    <line x1="12" y1="18" x2="12" y2="18" strokeLinecap="round" />
                  </svg>
                  필터
                  {hasActiveFilters && (
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 확장 필터 패널 */}
          {filterOpen && (
            <div className="px-4 pb-4 pt-0 border-t border-black/[0.05] dark:border-white/[0.05] mt-0">
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">파일 형식</label>
                  <select
                    value={formatFilter}
                    onChange={(e) => { setFormatFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 px-3 text-[12px] font-medium text-neutral-900 dark:text-white focus:outline-none appearance-none"
                  >
                    <option value="전체">전체 형식</option>
                    <option value="표">표 (Table)</option>
                    <option value="이미지 카드">이미지 카드</option>
                    <option value="요약 텍스트">요약 텍스트</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">기간 (YY.MM.DD)</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={startDate}
                      onChange={(e) => { setStartDate(formatDateDots(e.target.value)); setCurrentPage(1); }}
                      placeholder="00.00.00"
                      className="w-full h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 px-3 text-[12px] font-medium text-center text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none"
                    />
                    <span className="text-[11px] text-neutral-400 shrink-0">—</span>
                    <input
                      type="text"
                      value={endDate}
                      onChange={(e) => { setEndDate(formatDateDots(e.target.value)); setCurrentPage(1); }}
                      placeholder="00.00.00"
                      className="w-full h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 px-3 text-[12px] font-medium text-center text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">프로젝트</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={projectFilter}
                      onChange={(e) => { setProjectFilter(e.target.value); setCurrentPage(1); }}
                      className="w-full h-9 rounded-lg bg-neutral-100 dark:bg-neutral-800 px-3 text-[12px] font-medium text-neutral-900 dark:text-white focus:outline-none appearance-none"
                    >
                      {projectOptions.map((name) => (
                        <option key={name} value={name}>{name === '전체' ? '전체 프로젝트' : name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="shrink-0 h-9 px-3 rounded-lg text-[12px] font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors whitespace-nowrap"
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
