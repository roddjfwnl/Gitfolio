import React, { useState } from 'react';
import TossPaymentModal from '../components/TossPaymentModal.jsx';

const CREDIT_PLANS = [
  {
    feature: 'PDF 형식 보고서',
    desc: '전문적으로 디자인된 PDF 보고서 생성',
    unitPrice: 100,
    packs: [
      { count: 1, price: 100, label: '1회', badge: null, grant: { type: 'pdf', count: 1 } },
      { count: 5, price: 450, label: '5회', badge: '10% 할인', grant: { type: 'pdf', count: 5 } },
      { count: 10, price: 850, label: '10회', badge: '15% 할인', best: true, grant: { type: 'pdf', count: 10 } },
    ],
  },
  {
    feature: 'AI 맞춤 보고서',
    desc: '직무·기업 맞춤형 AI 커스터마이징 보고서 생성',
    unitPrice: 150,
    packs: [
      { count: 1, price: 150, label: '1회', badge: null, grant: { type: 'ai', count: 1 } },
      { count: 5, price: 650, label: '5회', badge: '13% 할인', grant: { type: 'ai', count: 5 } },
      { count: 10, price: 1200, label: '10회', badge: '20% 할인', best: true, grant: { type: 'ai', count: 10 } },
    ],
  },
];

const PERIOD_PLANS = [
  {
    id: 'week',
    name: '7일권',
    price: 1490,
    period: '7일',
    perks: ['PDF 보고서 2회/일', 'AI 맞춤 보고서 1회/일', '분석 우선 처리'],
    badge: null,
    grant: { type: 'sub', days: 7, label: '7일권' },
  },
  {
    id: 'month',
    name: '30일권',
    price: 3900,
    period: '30일',
    perks: ['PDF 보고서 3회/일', 'AI 맞춤 보고서 2회/일', '분석 우선 처리'],
    badge: '인기',
    best: true,
    grant: { type: 'sub', days: 30, label: '30일권' },
  },
  {
    id: 'quarter',
    name: '90일권',
    price: 8900,
    period: '90일',
    perks: ['PDF 보고서 5회/일', 'AI 맞춤 보고서 3회/일', '분석 우선 처리', '신규 기능 우선 체험'],
    badge: '최저가',
    grant: { type: 'sub', days: 90, label: '90일권' },
  },
];

const BUNDLE_PLANS = [
  {
    id: 'bundle-s',
    name: 'PDF+AI 세트 S',
    base: 'PDF 10 + AI 10',
    bonus: '+PDF 1  ·  +AI 1',
    totalDesc: '총 22회',
    price: 1990,
    badge: null,
    grant: { type: 'bundle', pdf: 11, ai: 11 },
  },
  {
    id: 'bundle-m',
    name: 'PDF+AI 세트 M',
    base: 'PDF 20 + AI 20',
    bonus: '+PDF 3  ·  +AI 3',
    totalDesc: '총 46회',
    price: 3800,
    badge: '추천',
    best: true,
    grant: { type: 'bundle', pdf: 23, ai: 23 },
  },
  {
    id: 'bundle-l',
    name: 'PDF+AI 세트 L',
    base: 'PDF 30 + AI 30',
    bonus: '+PDF 4  ·  +AI 4',
    totalDesc: '총 68회',
    price: 5500,
    badge: '최대 절감',
    grant: { type: 'bundle', pdf: 34, ai: 34 },
  },
];

function PriceTag({ price }) {
  return (
    <span className="text-[22px] font-bold tracking-tight text-neutral-900 dark:text-white">
      {price.toLocaleString()}
      <span className="text-[13px] font-medium text-neutral-500 dark:text-neutral-400 ml-0.5">원</span>
    </span>
  );
}

export default function Market({ onShowModal, onGrantTicket, savedCards = [] }) {
  const [tab, setTab] = useState('credit');
  const [paymentItem, setPaymentItem] = useState(null);
  const [selectedCreditPack, setSelectedCreditPack] = useState(null);
  const [selectedPayCard, setSelectedPayCard] = useState(savedCards[0]?.id ?? null);
  const [payMethod, setPayMethod] = useState(savedCards.length > 0 ? 'card' : 'other');
  const [selectedPeriodPlan, setSelectedPeriodPlan] = useState(null);

  const handlePurchase = (name, price, grant) => {
    setPaymentItem({ name, price, grant });
  };

  const handlePaymentSuccess = () => {
    if (paymentItem?.grant) onGrantTicket(paymentItem.grant);
    onShowModal({
      title: '구매 완료',
      message: `${paymentItem?.name} 이용권이 계정에 적용되었습니다.`,
    });
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] py-14 px-4 sm:px-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* 헤더 */}
        <div>
          <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-2">Market</p>
          <h1 className="text-[1.75rem] font-semibold tracking-tight text-neutral-900 dark:text-white leading-tight">
            마켓
          </h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            유료 기능을 이용권 단위로 구매하세요.
          </p>
        </div>

        {/* 탭 */}
        <div className="flex h-10 w-fit rounded-xl bg-neutral-100 dark:bg-neutral-800 p-1 gap-0.5">
          {[
            { id: 'credit', label: '횟수차감권' },
            { id: 'period', label: '기간권' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-5 h-full rounded-lg text-[13px] font-semibold transition-all ${
                tab === t.id
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 횟수차감권 */}
        {tab === 'credit' && (
          <div className="flex gap-5">
            {/* 3-column grid */}
            <div className="flex-1 grid grid-cols-3 gap-3 h-[520px]">

              {/* PDF 보고서 */}
              <div className="flex flex-col h-full rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
                <div className="px-4 py-3 border-b border-black/[0.05] dark:border-white/[0.05]">
                  <h2 className="text-[13px] font-semibold text-neutral-900 dark:text-white">PDF 보고서</h2>
                  <p className="mt-0.5 text-[11px] text-neutral-400">회당 100원</p>
                </div>
                <div className="flex flex-col flex-1 gap-2 p-3">
                  {CREDIT_PLANS[0].packs.map((pack) => {
                    const id = `pdf-${pack.count}`;
                    const sel = selectedCreditPack?.id === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedCreditPack({ id, type: 'pdf', plan: CREDIT_PLANS[0], pack })}
                        className={`flex-1 flex flex-col text-left px-3 py-3 rounded-xl transition-all ${
                          sel
                            ? 'border-2 border-neutral-900 dark:border-white'
                            : 'border border-black/[0.07] dark:border-white/[0.07] hover:border-neutral-400 dark:hover:border-neutral-500'
                        }`}
                      >
                        <span className="text-[14px] font-semibold text-neutral-900 dark:text-white block mb-0.5">{pack.label}</span>
                        <span className="text-[18px] font-bold text-neutral-900 dark:text-white block leading-none">{pack.price.toLocaleString()}<span className="text-[11px] font-medium ml-0.5">원</span></span>
                        <span className="mt-1.5 text-[11px] text-neutral-400 dark:text-neutral-500 block">
                          {pack.count === 1 ? '단건 이용' : `1회당 ${Math.round(pack.price / pack.count)}원`}
                        </span>
                        {pack.badge
                          ? <span className="mt-auto pt-2 inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">{pack.badge}</span>
                          : <span className="mt-auto pt-2 inline-block text-[10px] opacity-0">_</span>
                        }
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* AI 맞춤 보고서 */}
              <div className="flex flex-col h-full rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">
                <div className="px-4 py-3 border-b border-black/[0.05] dark:border-white/[0.05]">
                  <h2 className="text-[13px] font-semibold text-neutral-900 dark:text-white">AI 맞춤 보고서</h2>
                  <p className="mt-0.5 text-[11px] text-neutral-400">회당 150원</p>
                </div>
                <div className="flex flex-col flex-1 gap-2 p-3">
                  {CREDIT_PLANS[1].packs.map((pack) => {
                    const id = `ai-${pack.count}`;
                    const sel = selectedCreditPack?.id === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedCreditPack({ id, type: 'ai', plan: CREDIT_PLANS[1], pack })}
                        className={`flex-1 flex flex-col text-left px-3 py-3 rounded-xl transition-all ${
                          sel
                            ? 'border-2 border-neutral-900 dark:border-white'
                            : 'border border-black/[0.07] dark:border-white/[0.07] hover:border-neutral-400 dark:hover:border-neutral-500'
                        }`}
                      >
                        <span className="text-[14px] font-semibold text-neutral-900 dark:text-white block mb-0.5">{pack.label}</span>
                        <span className="text-[18px] font-bold text-neutral-900 dark:text-white block leading-none">{pack.price.toLocaleString()}<span className="text-[11px] font-medium ml-0.5">원</span></span>
                        <span className="mt-1.5 text-[11px] text-neutral-400 dark:text-neutral-500 block">
                          {pack.count === 1 ? '단건 이용' : `1회당 ${Math.round(pack.price / pack.count)}원`}
                        </span>
                        {pack.badge
                          ? <span className="mt-auto pt-2 inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">{pack.badge}</span>
                          : <span className="mt-auto pt-2 inline-block text-[10px] opacity-0">_</span>
                        }
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PDF + AI 세트 */}
              <div className="flex flex-col h-full rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 ring-1 ring-blue-200/60 dark:ring-blue-800/40 overflow-hidden">
                <div className="px-4 py-3 border-b border-blue-200/50 dark:border-blue-800/30">
                  <h2 className="text-[13px] font-semibold text-blue-700 dark:text-blue-300">PDF + AI 세트</h2>
                  <p className="mt-0.5 text-[11px] text-blue-500/70 dark:text-blue-400/70">세트 할인 적용</p>
                </div>
                <div className="flex flex-col flex-1 gap-2 p-3">
                  {BUNDLE_PLANS.map((bundle) => {
                    const sel = selectedCreditPack?.id === bundle.id;
                    const countLabel = `${bundle.base.split(' ')[1]}회 세트`;
                    return (
                      <button
                        key={bundle.id}
                        type="button"
                        onClick={() => setSelectedCreditPack({ id: bundle.id, type: 'bundle', bundle })}
                        className={`relative flex-1 flex flex-col text-left px-3 py-3 rounded-xl transition-all ${
                          sel
                            ? 'border-2 border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/40'
                            : 'border border-blue-200/60 dark:border-blue-800/40 hover:border-blue-400 dark:hover:border-blue-600'
                        }`}
                      >
                        {bundle.badge && (
                          <span className="absolute top-1.5 right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-blue-500 text-white leading-none">
                            {bundle.badge}
                          </span>
                        )}
                        <span className="text-[14px] font-semibold text-blue-700 dark:text-blue-300 block mb-0.5">{countLabel}</span>
                        <span className="text-[18px] font-bold text-neutral-900 dark:text-white block leading-none">{bundle.price.toLocaleString()}<span className="text-[11px] font-medium ml-0.5">원</span></span>
                        <span className="mt-1.5 text-[11px] text-blue-500/60 dark:text-blue-400/50 block">
                          회당 ~{Math.round(bundle.price / (bundle.grant.pdf + bundle.grant.ai))}원
                        </span>
                        <span className="mt-auto pt-2 inline-block text-[10px] font-semibold text-blue-500 dark:text-blue-400">{bundle.bonus} 보너스</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Panel */}
            <div className="w-[220px] flex-shrink-0">
              <div className="flex flex-col rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] p-4 h-[520px]">
                {!selectedCreditPack ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <svg className="w-8 h-8 text-neutral-200 dark:text-neutral-700 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="6" width="18" height="13" rx="2" />
                      <path d="M3 10h18" />
                    </svg>
                    <p className="text-[12px] text-neutral-400 dark:text-neutral-500 leading-relaxed">이용권을<br/>선택해주세요.</p>
                  </div>
                ) : (() => {
                  const sp = selectedCreditPack;
                  const isBundle = sp.type === 'bundle';
                  const name = isBundle ? sp.bundle.name : `${sp.plan.feature} ${sp.pack.label}`;
                  const price = isBundle ? sp.bundle.price : sp.pack.price;
                  const grant = isBundle ? sp.bundle.grant : sp.pack.grant;
                  const PACK_PERKS = {
                    pdf: ['전문 디자인 PDF 보고서 생성', '즉시 다운로드 가능', '여러 레포에 분할 사용 가능', '구매 후 1년 이내 사용'],
                    ai: ['직무·기업 맞춤 AI 분석', '커스터마이징 보고서 생성', '여러 레포에 분할 사용 가능', '구매 후 1년 이내 사용'],
                    bundle: ['PDF·AI 자유롭게 혼용', '세트 보너스 즉시 지급', '여러 레포에 분할 사용 가능', '구매 후 1년 이내 사용'],
                  };
                  const perks = PACK_PERKS[sp.type] ?? [];
                  const doPay = () => {
                    if (payMethod === 'card') {
                      if (!selectedPayCard) return;
                      onGrantTicket(grant);
                      onShowModal({ title: '구매 완료', message: `${name} 이용권이 계정에 적용되었습니다.` });
                    } else {
                      handlePurchase(name, price, grant);
                    }
                  };
                  const payDisabled = payMethod === 'card' && !selectedPayCard;
                  return (
                    <div className="flex flex-col h-full">
                      {/* 이용권 정보 */}
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">선택한 이용권</p>
                        <p className="text-[13px] font-semibold text-neutral-900 dark:text-white leading-snug">{name}</p>
                        {isBundle ? (
                          <div className="mt-2 space-y-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-neutral-500 dark:text-neutral-400">기본</span>
                              <span className="text-neutral-900 dark:text-white font-medium">{sp.bundle.base}</span>
                            </div>
                            <div className="flex justify-between text-[11px]">
                              <span className="text-neutral-500 dark:text-neutral-400">보너스</span>
                              <span className="text-blue-500 dark:text-blue-400 font-medium">{sp.bundle.bonus}</span>
                            </div>
                            <div className="flex justify-between text-[11px]">
                              <span className="text-neutral-500 dark:text-neutral-400">합계</span>
                              <span className="text-neutral-900 dark:text-white font-medium">{sp.bundle.totalDesc}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-1.5">
                            {sp.pack.badge && (
                              <span className="inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                                {sp.pack.badge}
                              </span>
                            )}
                            {sp.pack.count > 1 && (
                              <p className="mt-0.5 text-[11px] text-neutral-400">1회당 {Math.round(price / sp.pack.count).toLocaleString()}원</p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* 포함 혜택 */}
                      <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
                        <p className="text-[10px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">포함 혜택</p>
                        <ul className="space-y-1.5">
                          {perks.map((perk) => (
                            <li key={perk} className="flex items-start gap-1.5">
                              <svg className="w-3 h-3 mt-0.5 shrink-0 text-neutral-400 dark:text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                              <span className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-tight">{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* 결제 수단 */}
                      <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
                        <p className="text-[10px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">결제 수단</p>
                        <div className="flex h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 p-0.5 gap-0.5 mb-2.5">
                          {[{ id: 'card', label: '내 카드' }, { id: 'other', label: '일반 결제' }].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setPayMethod(m.id)}
                              className={`flex-1 rounded-md text-[11px] font-semibold transition-all ${
                                payMethod === m.id
                                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                        {payMethod === 'card' ? (
                          savedCards.length > 0 ? (
                            <div className="space-y-1.5">
                              {savedCards.map((card) => (
                                <button
                                  key={card.id}
                                  type="button"
                                  onClick={() => setSelectedPayCard(card.id)}
                                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-all ${
                                    selectedPayCard === card.id
                                      ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800'
                                      : 'border-black/[0.07] dark:border-white/[0.07] hover:border-neutral-300 dark:hover:border-neutral-600'
                                  }`}
                                >
                                  <span className="text-[11px] font-semibold text-neutral-900 dark:text-white block leading-tight">{card.alias}</span>
                                  <span className="text-[10px] text-neutral-400">····{card.lastFour}</span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-lg bg-neutral-50 dark:bg-neutral-800/60 px-3 py-3 text-center">
                              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">등록된 카드가 없습니다.</p>
                              <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5">마이페이지에서 카드를 등록하세요.</p>
                            </div>
                          )
                        ) : (
                          <div className="rounded-lg bg-neutral-50 dark:bg-neutral-800/60 px-3 py-2.5 text-center">
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">결제하기를 눌러 진행하세요.</p>
                          </div>
                        )}
                      </div>

                      {/* 결제금액 + 버튼 */}
                      <div className="mt-auto pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
                        <div className="flex justify-between items-baseline mb-3">
                          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">결제금액</span>
                          <span className="text-[16px] font-bold text-neutral-900 dark:text-white">
                            {price.toLocaleString()}
                            <span className="text-[11px] font-medium ml-0.5">원</span>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={doPay}
                          disabled={payDisabled}
                          className={`w-full h-9 rounded-xl text-[12px] font-semibold transition-opacity ${
                            payDisabled
                              ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-400 dark:text-neutral-500 cursor-not-allowed'
                              : 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-85'
                          }`}
                        >
                          결제하기
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* 기간권 */}
        {tab === 'period' && (
          <div className="flex gap-5">
            {/* 3 plan cards */}
            <div className="flex-1 grid grid-cols-3 gap-4 h-[520px]">
              {PERIOD_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPeriodPlan(plan)}
                  className={`relative flex flex-col h-full rounded-2xl border-2 p-6 cursor-pointer transition-all ${
                    selectedPeriodPlan?.id === plan.id
                      ? 'border-neutral-900 dark:border-white bg-white dark:bg-[#1C1C1E]'
                      : 'border-black/[0.07] dark:border-white/[0.07] bg-white dark:bg-[#1C1C1E] hover:border-neutral-300 dark:hover:border-neutral-600'
                  }`}
                >
                  {plan.badge && (
                    <span className={`absolute -top-3 left-5 text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      plan.best
                        ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                        : 'bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200'
                    }`}>
                      {plan.badge}
                    </span>
                  )}

                  <div className="mb-5">
                    <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">{plan.period}</p>
                    <h3 className="text-[17px] font-semibold text-neutral-900 dark:text-white">{plan.name}</h3>
                  </div>

                  <div className="mb-5">
                    <PriceTag price={plan.price} />
                    <p className="mt-0.5 text-[11px] text-neutral-400">
                      일 {Math.round(plan.price / parseInt(plan.period)).toLocaleString()}원
                    </p>
                  </div>

                  <ul className="flex-1 space-y-2">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <svg className="w-3.5 h-3.5 mt-0.5 shrink-0 text-neutral-500 dark:text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span className="text-[12px] text-neutral-600 dark:text-neutral-400">{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Right panel */}
            <div className="w-[220px] flex-shrink-0">
              <div className="flex flex-col rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] p-4 h-[520px]">
                {!selectedPeriodPlan ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <svg className="w-8 h-8 text-neutral-200 dark:text-neutral-700 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="6" width="18" height="13" rx="2" />
                      <path d="M3 10h18" />
                    </svg>
                    <p className="text-[12px] text-neutral-400 dark:text-neutral-500 leading-relaxed">이용권을<br/>선택해주세요.</p>
                  </div>
                ) : (() => {
                  const plan = selectedPeriodPlan;
                  const payDisabled = payMethod === 'card' && !selectedPayCard;
                  const doPay = () => {
                    if (payMethod === 'card') {
                      if (!selectedPayCard) return;
                      onGrantTicket(plan.grant);
                      onShowModal({ title: '구매 완료', message: `${plan.name} 이용권이 계정에 적용되었습니다.` });
                    } else {
                      handlePurchase(plan.name, plan.price, plan.grant);
                    }
                  };
                  return (
                    <div className="flex flex-col h-full">
                      {/* 이용권 정보 */}
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">선택한 이용권</p>
                        <p className="text-[13px] font-semibold text-neutral-900 dark:text-white leading-snug">{plan.name}</p>
                        <div className="mt-1.5">
                          <p className="text-[11px] text-neutral-400">{plan.period} 이용</p>
                          <p className="text-[11px] text-neutral-400 mt-0.5">일 {Math.round(plan.price / parseInt(plan.period)).toLocaleString()}원</p>
                        </div>
                      </div>

                      {/* 포함 혜택 */}
                      <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
                        <p className="text-[10px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">포함 혜택</p>
                        <ul className="space-y-1.5">
                          {plan.perks.map((perk) => (
                            <li key={perk} className="flex items-start gap-1.5">
                              <svg className="w-3 h-3 mt-0.5 shrink-0 text-neutral-400 dark:text-neutral-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                              <span className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-tight">{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* 결제 수단 */}
                      <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
                        <p className="text-[10px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-2">결제 수단</p>
                        <div className="flex h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 p-0.5 gap-0.5 mb-2.5">
                          {[{ id: 'card', label: '내 카드' }, { id: 'other', label: '일반 결제' }].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setPayMethod(m.id)}
                              className={`flex-1 rounded-md text-[11px] font-semibold transition-all ${
                                payMethod === m.id
                                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-sm'
                                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                        {payMethod === 'card' ? (
                          savedCards.length > 0 ? (
                            <div className="space-y-1.5">
                              {savedCards.map((card) => (
                                <button
                                  key={card.id}
                                  type="button"
                                  onClick={() => setSelectedPayCard(card.id)}
                                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-all ${
                                    selectedPayCard === card.id
                                      ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800'
                                      : 'border-black/[0.07] dark:border-white/[0.07] hover:border-neutral-300 dark:hover:border-neutral-600'
                                  }`}
                                >
                                  <span className="text-[11px] font-semibold text-neutral-900 dark:text-white block leading-tight">{card.alias}</span>
                                  <span className="text-[10px] text-neutral-400">····{card.lastFour}</span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-lg bg-neutral-50 dark:bg-neutral-800/60 px-3 py-3 text-center">
                              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">등록된 카드가 없습니다.</p>
                              <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5">마이페이지에서 카드를 등록하세요.</p>
                            </div>
                          )
                        ) : (
                          <div className="rounded-lg bg-neutral-50 dark:bg-neutral-800/60 px-3 py-2.5 text-center">
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">결제하기를 눌러 진행하세요.</p>
                          </div>
                        )}
                      </div>

                      {/* 결제금액 + 버튼 */}
                      <div className="mt-auto pt-3 border-t border-black/[0.06] dark:border-white/[0.06]">
                        <div className="flex justify-between items-baseline mb-3">
                          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">결제금액</span>
                          <span className="text-[16px] font-bold text-neutral-900 dark:text-white">
                            {plan.price.toLocaleString()}
                            <span className="text-[11px] font-medium ml-0.5">원</span>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={doPay}
                          disabled={payDisabled}
                          className={`w-full h-9 rounded-xl text-[12px] font-semibold transition-opacity ${
                            payDisabled
                              ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-400 dark:text-neutral-500 cursor-not-allowed'
                              : 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-85'
                          }`}
                        >
                          결제하기
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* 토스페이먼츠 결제 모달 */}
        {paymentItem && (
          <TossPaymentModal
            item={paymentItem}
            onClose={() => setPaymentItem(null)}
            onSuccess={handlePaymentSuccess}
          />
        )}

        {/* 안내 */}
        <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] px-6 py-5">
          <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-neutral-400 mb-3">유의사항</p>
          <ul className="space-y-1.5 text-[12px] text-neutral-500 dark:text-neutral-400">
            <li>• 횟수차감권은 구매 후 1년 이내 사용해야 합니다.</li>
            <li>• 기간권은 구매 즉시 적용되며 기간 만료 후 자동 갱신되지 않습니다.</li>
            <li>• 미사용 이용권은 환불되지 않습니다.</li>
            <li>• 결제 오류 및 문의는 고객센터로 연락해주세요.</li>
          </ul>
        </div>

      </div>
    </div>
  );
}
