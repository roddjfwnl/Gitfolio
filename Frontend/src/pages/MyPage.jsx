import React, { useMemo, useState } from 'react';
import { DemoCardWarning } from '../components/DemoNotice.jsx';

const CARD_COMPANIES = ['신한', '삼성', 'KB국민', '현대', '롯데', '하나', '우리', 'NH농협', 'IBK기업', 'BC'];

function fmtCardNum(val) {
  const d = val.replace(/\D/g, '').slice(0, 16);
  return d.match(/.{1,4}/g)?.join(' ') ?? d;
}

function fmtExpiry(val) {
  const d = val.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

function downloadCSV(history) {
  if (!history.length) return;
  const headers = ['프로젝트명', '형식', '날짜', '기술스택', '기여도', '커밋수', '요약'];
  const rows = history.map((item) => [
    item.repoName,
    item.format,
    item.date,
    item.techStack.join(' / '),
    item.contributionRate,
    item.commitCount,
    `"${item.summary.replace(/"/g, '""')}"`,
  ]);
  const csv = '﻿' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Gitfolio_전체내역.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadJSON(history) {
  if (!history.length) return;
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' })
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Gitfolio_전체내역.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function MyPage({
  user,
  history = [],
  onUpdateUser,
  onWithdrawComplete,
  onShowModal,
  savedCards = [],
  onSaveCard,
  onDeleteCard,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const [cardStep, setCardStep] = useState(null);
  const [cardForm, setCardForm] = useState({ company: '', number: '', expiry: '', cvc: '', pw: '' });
  const [cardFormErrors, setCardFormErrors] = useState({});
  const [pendingCard, setPendingCard] = useState(null);
  const [cardAlias, setCardAlias] = useState('');

  const stats = useMemo(() => {
    if (!history.length) return null;
    const formatCount = {};
    const projectCount = {};
    let totalRate = 0;
    let rateCount = 0;
    history.forEach((item) => {
      formatCount[item.format] = (formatCount[item.format] || 0) + 1;
      projectCount[item.repoName] = (projectCount[item.repoName] || 0) + 1;
      const rate = parseInt(item.contributionRate);
      if (!isNaN(rate)) { totalRate += rate; rateCount++; }
    });
    const topFormat = Object.entries(formatCount).sort((a, b) => b[1] - a[1])[0]?.[0];
    const topProject = Object.entries(projectCount).sort((a, b) => b[1] - a[1])[0]?.[0];
    const avgRate = rateCount ? Math.round(totalRate / rateCount) : null;
    return { total: history.length, topFormat, topProject, avgRate };
  }, [history]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onUpdateUser({ ...user, name, bio });
    setIsEditing(false);
    onShowModal({ title: '저장 완료', message: '회원 정보가 안전하게 수정되었습니다.' });
  };

  const handleWithdraw = (e) => {
    e.preventDefault();
    onShowModal({
      title: '회원 탈퇴 및 30일 유예 기간 안내',
      message:
        '회원 탈퇴 신청 시 즉시 비활성화되며, 30일의 유예 기간 동안 기존 정리 내역과 계정 정보가 임시 보관됩니다.\n30일 이내 재로그인 시 탈퇴가 철회되며, 30일 경과 후 모든 데이터는 영구 파기됩니다.\n\n탈퇴를 진행하시겠습니까?',
      type: 'confirm',
      onConfirm: onWithdrawComplete,
    });
  };

  const handleCardFormSubmit = () => {
    const e = {};
    if (!cardForm.company) e.company = '카드사를 선택해주세요';
    if (cardForm.number.replace(/\s/g, '').length < 16) e.number = '카드 번호 16자리를 입력해주세요';
    if (cardForm.expiry.length < 5) e.expiry = '유효기간을 입력해주세요';
    if (cardForm.cvc.length < 3) e.cvc = 'CVC 3자리를 입력해주세요';
    if (cardForm.pw.length < 2) e.pw = '비밀번호 앞 2자리를 입력해주세요';
    if (Object.keys(e).length) { setCardFormErrors(e); return; }
    setPendingCard({
      id: Date.now(),
      company: cardForm.company,
      lastFour: cardForm.number.replace(/\s/g, '').slice(-4),
      expiry: cardForm.expiry,
    });
    setCardAlias(cardForm.company + ' 카드');
    setCardStep('alias');
  };

  const handleCardAliasSave = () => {
    if (!cardAlias.trim()) return;
    onSaveCard({ ...pendingCard, alias: cardAlias.trim() });
    setCardStep(null);
    setCardForm({ company: '', number: '', expiry: '', cvc: '', pw: '' });
    setCardAlias('');
    setPendingCard(null);
    setCardFormErrors({});
  };

  const handleDeleteCard = (id) => {
    onShowModal({
      title: '카드 삭제',
      message: '등록된 결제수단을 삭제하시겠습니까?',
      type: 'confirm',
      onConfirm: () => onDeleteCard(id),
    });
  };

  const cancelCardForm = () => {
    setCardStep(null);
    setCardForm({ company: '', number: '', expiry: '', cvc: '', pw: '' });
    setCardFormErrors({});
    setPendingCard(null);
    setCardAlias('');
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] py-14 px-4 sm:px-8 transition-colors">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* 헤더 */}
        <div>
          <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-1.5">My Page</p>
          <h1 className="text-[1.75rem] font-semibold tracking-tight text-neutral-900 dark:text-white leading-tight">
            마이페이지
          </h1>
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
            연동된 GitHub 계정 정보 및 보안 설정을 관리합니다.
          </p>
        </div>

        {/* Row 1: 프로필 | 분석 내역 내보내기 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

          {/* 프로필 */}
          <section className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
            <div className="px-6 py-5 flex items-center gap-4 border-b border-black/[0.05] dark:border-white/[0.05]">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-12 w-12 rounded-full object-cover ring-1 ring-black/[0.06] dark:ring-white/[0.06]"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 ring-1 ring-black/[0.06]">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-white truncate">
                  {user.name}
                </p>
                <p className="text-[12px] text-neutral-400 mt-0.5">@{user.githubId}</p>
              </div>
              <button
                type="button"
                onClick={() => { if (isEditing) { setName(user.name); setBio(user.bio); } setIsEditing((p) => !p); }}
                className="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
              >
                {isEditing ? '취소' : '수정'}
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">이름</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 px-3.5 text-sm text-neutral-900 dark:text-white disabled:opacity-50 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">이메일</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 px-3.5 text-sm text-neutral-900 dark:text-white opacity-50 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">한 줄 소개</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 px-3.5 text-sm text-neutral-900 dark:text-white disabled:opacity-50 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                />
              </div>
              {isEditing && (
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="h-9 px-5 rounded-full text-[12px] font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-85 transition-opacity"
                  >
                    변경사항 저장
                  </button>
                </div>
              )}
            </form>

            <div className="px-6 py-4 border-t border-black/[0.05] dark:border-white/[0.05] flex items-center justify-between">
              <span className="text-[12px] text-neutral-500 dark:text-neutral-400">연동 상태</span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                GitHub 연결됨
              </span>
            </div>
          </section>

          {/* 분석 내역 내보내기 */}
          <section className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
            <div className="px-6 py-4 border-b border-black/[0.05] dark:border-white/[0.05]">
              <h3 className="text-[13px] font-semibold text-neutral-900 dark:text-white">분석 내역 내보내기</h3>
              <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                지금까지 생성한 포트폴리오 정리 내역을 파일로 저장합니다.
              </p>
            </div>

            {stats ? (
              <div className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                {[
                  { label: '총 분석 건수', value: `${stats.total}건` },
                  { label: '평균 기여도', value: stats.avgRate != null ? `${stats.avgRate}%` : '—' },
                  { label: '최다 분석 프로젝트', value: stats.topProject || '—' },
                  { label: '주로 사용한 형식', value: stats.topFormat || '—' },
                ].map((row) => (
                  <div key={row.label} className="px-6 py-3.5 flex items-center justify-between">
                    <span className="text-[12px] text-neutral-500 dark:text-neutral-400">{row.label}</span>
                    <span className="text-[13px] font-semibold text-neutral-900 dark:text-white truncate ml-4 max-w-[160px] text-right">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-8 text-center">
                <p className="text-[13px] text-neutral-400">아직 분석 내역이 없습니다.</p>
                <p className="mt-1 text-[12px] text-neutral-400">분석하기 탭에서 첫 레포지토리를 정리해보세요.</p>
              </div>
            )}

            <div className="px-6 py-5 space-y-2 border-t border-black/[0.05] dark:border-white/[0.05]">
              <button
                type="button"
                disabled={!history.length}
                onClick={() => downloadCSV(history)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-[13px] font-semibold hover:opacity-85 disabled:opacity-30 transition-opacity"
              >
                <span>전체 내역 CSV로 저장</span>
                <svg className="w-4 h-4 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>
              <button
                type="button"
                disabled={!history.length}
                onClick={() => downloadJSON(history)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-[13px] font-semibold hover:bg-neutral-200 dark:hover:bg-neutral-700 disabled:opacity-30 transition-colors"
              >
                <span>전체 내역 JSON으로 저장</span>
                <svg className="w-4 h-4 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </button>
            </div>
          </section>
        </div>

        {/* Row 2: 고객센터 | 서비스 정보 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* 고객센터 */}
          <section className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
            <div className="px-6 py-4 border-b border-black/[0.05] dark:border-white/[0.05]">
              <h3 className="text-[13px] font-semibold text-neutral-900 dark:text-white">고객센터</h3>
              <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                문의 및 불편 사항을 남겨주세요.
              </p>
            </div>
            <div className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
              {[
                {
                  label: '1:1 문의하기',
                  sub: '평균 응답 시간 24시간 이내',
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  ),
                  action: () => window.open('https://forms.gle/HwGkx5E9kC5wsZ8b6', '_blank', 'noopener,noreferrer'),
                },
                {
                  label: '자주 묻는 질문',
                  sub: 'FAQ 바로가기',
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  ),
                  action: () => onShowModal({ title: 'FAQ', message: 'FAQ 페이지는 현재 준비 중입니다.' }),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-400 dark:text-neutral-500 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors">
                      {item.icon}
                    </span>
                    <div className="text-left">
                      <p className="text-[13px] font-medium text-neutral-900 dark:text-white">{item.label}</p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">{item.sub}</p>
                    </div>
                  </div>
                  <svg className="w-3.5 h-3.5 text-neutral-300 dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              ))}
            </div>
          </section>

          {/* 서비스 정보 */}
          <section className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
            <div className="px-6 py-4 border-b border-black/[0.05] dark:border-white/[0.05]">
              <h3 className="text-[13px] font-semibold text-neutral-900 dark:text-white">서비스 정보</h3>
              <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                약관 및 개인정보 처리방침을 확인합니다.
              </p>
            </div>
            <div className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
              {[
                {
                  label: '이용약관',
                  sub: '서비스 이용 조건 확인',
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                  ),
                  action: () => onShowModal({ title: '이용약관', message: '이용약관 페이지는 현재 준비 중입니다.' }),
                },
                {
                  label: '개인정보 처리방침',
                  sub: '개인정보 수집 및 이용 안내',
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  ),
                  action: () => onShowModal({ title: '개인정보 처리방침', message: '개인정보 처리방침 페이지는 현재 준비 중입니다.' }),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-400 dark:text-neutral-500 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors">
                      {item.icon}
                    </span>
                    <div className="text-left">
                      <p className="text-[13px] font-medium text-neutral-900 dark:text-white">{item.label}</p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">{item.sub}</p>
                    </div>
                  </div>
                  <svg className="w-3.5 h-3.5 text-neutral-300 dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* 결제수단 관리 */}
        <section className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
          <div className="px-6 py-4 border-b border-black/[0.05] dark:border-white/[0.05] flex items-center justify-between">
            <div>
              <h3 className="text-[13px] font-semibold text-neutral-900 dark:text-white">결제수단 관리</h3>
              <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">등록된 카드로 마켓에서 간편하게 결제하세요.</p>
            </div>
            {cardStep === null && (
              <button
                type="button"
                onClick={() => setCardStep('form')}
                className="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
              >
                + 등록하기
              </button>
            )}
          </div>

          {/* 등록된 카드 목록 */}
          {cardStep === null && (
            savedCards.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <p className="text-[13px] text-neutral-400">등록된 결제수단이 없습니다.</p>
                <p className="mt-1 text-[12px] text-neutral-400">카드를 등록하면 마켓에서 간편 결제할 수 있습니다.</p>
              </div>
            ) : (
              <div className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                {savedCards.map((card) => (
                  <div key={card.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4 text-neutral-500 dark:text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[13px] font-semibold text-neutral-900 dark:text-white">{card.alias}</p>
                        <p className="text-[11px] text-neutral-400 mt-0.5">{card.company} · ****-****-****-{card.lastFour} · {card.expiry}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCard(card.id)}
                      className="shrink-0 text-[12px] font-medium text-neutral-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    >
                      삭제
                    </button>
                  </div>
                ))}
              </div>
            )
          )}

          {/* 카드 등록 폼 */}
          {cardStep === 'form' && (
            <div className="px-6 py-5 space-y-4">
              <DemoCardWarning />
              <div>
                <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-2">카드사</label>
                <div className="flex flex-wrap gap-1.5">
                  {CARD_COMPANIES.map((co) => (
                    <button
                      key={co}
                      type="button"
                      onClick={() => { setCardForm((p) => ({ ...p, company: co })); setCardFormErrors((p) => ({ ...p, company: undefined })); }}
                      className={`h-8 px-3 rounded-full text-[12px] font-semibold transition-all ${
                        cardForm.company === co
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                      }`}
                    >
                      {co}
                    </button>
                  ))}
                </div>
                {cardFormErrors.company && <p className="text-[11px] text-red-500 mt-1.5">{cardFormErrors.company}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">카드번호</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0000 0000 0000 0000"
                  value={cardForm.number}
                  onChange={(e) => { setCardForm((p) => ({ ...p, number: fmtCardNum(e.target.value) })); setCardFormErrors((p) => ({ ...p, number: undefined })); }}
                  style={{ fontFamily: 'monospace', letterSpacing: '0.08em' }}
                  className={`w-full h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 px-3.5 text-[13px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition ${cardFormErrors.number ? 'ring-1 ring-red-400' : ''}`}
                />
                {cardFormErrors.number && <p className="text-[11px] text-red-500 mt-1">{cardFormErrors.number}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">유효기간</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="MM / YY"
                    value={cardForm.expiry}
                    onChange={(e) => { setCardForm((p) => ({ ...p, expiry: fmtExpiry(e.target.value) })); setCardFormErrors((p) => ({ ...p, expiry: undefined })); }}
                    className={`w-full h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 px-3.5 text-[13px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition ${cardFormErrors.expiry ? 'ring-1 ring-red-400' : ''}`}
                  />
                  {cardFormErrors.expiry && <p className="text-[11px] text-red-500 mt-1">{cardFormErrors.expiry}</p>}
                </div>
                <div>
                  <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">CVC</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    placeholder="•••"
                    maxLength={4}
                    value={cardForm.cvc}
                    onChange={(e) => { setCardForm((p) => ({ ...p, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })); setCardFormErrors((p) => ({ ...p, cvc: undefined })); }}
                    className={`w-full h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 px-3.5 text-[13px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition ${cardFormErrors.cvc ? 'ring-1 ring-red-400' : ''}`}
                  />
                  {cardFormErrors.cvc && <p className="text-[11px] text-red-500 mt-1">{cardFormErrors.cvc}</p>}
                </div>
              </div>

              <div className="max-w-[50%] pr-1.5">
                <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">비밀번호 앞 2자리</label>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    placeholder="••"
                    maxLength={2}
                    value={cardForm.pw}
                    onChange={(e) => { setCardForm((p) => ({ ...p, pw: e.target.value.replace(/\D/g, '').slice(0, 2) })); setCardFormErrors((p) => ({ ...p, pw: undefined })); }}
                    className={`flex-1 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 px-3.5 text-[13px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition ${cardFormErrors.pw ? 'ring-1 ring-red-400' : ''}`}
                  />
                  <span className="text-[16px] text-neutral-300 dark:text-neutral-600 font-bold tracking-widest shrink-0">••</span>
                </div>
                {cardFormErrors.pw && <p className="text-[11px] text-red-500 mt-1">{cardFormErrors.pw}</p>}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={cancelCardForm}
                  className="h-9 px-4 rounded-full text-[12px] font-medium text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleCardFormSubmit}
                  className="h-9 px-5 rounded-full text-[12px] font-semibold bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-85 transition-opacity"
                >
                  저장하기
                </button>
              </div>
            </div>
          )}

          {/* 별칭 설정 */}
          {cardStep === 'alias' && pendingCard && (
            <div className="px-6 py-5 space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60">
                <div className="w-9 h-9 rounded-xl bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 text-neutral-500 dark:text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-neutral-900 dark:text-white">{pendingCard.company}</p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">****-****-****-{pendingCard.lastFour} · {pendingCard.expiry}</p>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-400 mb-1.5">별칭</label>
                <input
                  type="text"
                  placeholder="예: 내 신한 체크카드"
                  value={cardAlias}
                  onChange={(e) => setCardAlias(e.target.value)}
                  className="w-full h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 px-3.5 text-[13px] text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-600 transition"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={cancelCardForm}
                  className="h-9 px-4 rounded-full text-[12px] font-medium text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleCardAliasSave}
                  disabled={!cardAlias.trim()}
                  className="h-9 px-5 rounded-full text-[12px] font-semibold bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-85 disabled:opacity-40 transition-opacity"
                >
                  완료
                </button>
              </div>
            </div>
          )}
        </section>

        {/* 회원 탈퇴 */}
        <section className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
          <div className="px-6 py-5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-[13px] font-semibold text-neutral-900 dark:text-white">회원 탈퇴</h3>
              <p className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                탈퇴 신청 후 30일간 계정이 유지됩니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWithdrawOpen((p) => !p)}
              className="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-medium text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              {withdrawOpen ? '닫기' : '탈퇴'}
            </button>
          </div>

          {withdrawOpen && (
            <form onSubmit={handleWithdraw} className="px-6 pb-5 pt-0 border-t border-black/[0.05] dark:border-white/[0.05] space-y-3">
              <div className="mt-4 p-3.5 rounded-xl bg-red-50/80 dark:bg-red-950/20 ring-1 ring-red-100 dark:ring-red-900/30 text-[12px] text-red-700 dark:text-red-400 leading-relaxed space-y-1">
                <p>• 탈퇴 처리 즉시 서비스 이용이 중단됩니다.</p>
                <p>• 30일 경과 시 모든 토큰 및 분석 내역이 영구 삭제됩니다.</p>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="h-9 px-5 rounded-full text-[12px] font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors"
                >
                  탈퇴 신청하기
                </button>
              </div>
            </form>
          )}
        </section>

      </div>
    </div>
  );
}
