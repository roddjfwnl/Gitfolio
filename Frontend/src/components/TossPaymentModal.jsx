import React, { useState } from 'react';
import { DemoCardWarning } from './DemoNotice.jsx';

// ── Helpers ────────────────────────────────────────────────────────────────

function fmtCard(val) {
  const d = val.replace(/\D/g, '').slice(0, 16);
  return d.match(/.{1,4}/g)?.join(' ') ?? d;
}

function fmtExpiry(val) {
  const d = val.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

function genTxId() {
  return `TP${Date.now().toString(36).toUpperCase().slice(-8)}`;
}

// ── Icons ──────────────────────────────────────────────────────────────────

function IconCircle({ bg, text, dark }) {
  return (
    <div style={{ background: bg }} className="w-[22px] h-[22px] rounded-full flex items-center justify-center shrink-0">
      <span className={`text-[9px] font-black leading-none select-none ${dark ? 'text-[#191919]' : 'text-white'}`}>{text}</span>
    </div>
  );
}

function CardIcon({ active }) {
  const c = active ? '#0064FF' : '#B0B8C1';
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="5" width="20" height="14" rx="3" stroke={c} strokeWidth="1.7" />
      <line x1="2" y1="10" x2="22" y2="10" stroke={c} strokeWidth="1.7" />
      <rect x="4" y="13.5" width="4" height="2" rx="1" fill={c} />
    </svg>
  );
}

function SavedCardIcon({ active }) {
  const c = active ? '#0064FF' : '#B0B8C1';
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="5" width="20" height="14" rx="3" stroke={c} strokeWidth="1.7" />
      <line x1="2" y1="10" x2="22" y2="10" stroke={c} strokeWidth="1.7" />
      <circle cx="17" cy="15" r="2" fill={c} />
    </svg>
  );
}

function BankIcon({ active }) {
  const c = active ? '#0064FF' : '#B0B8C1';
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 21h18M3 10.5h18M5 10.5V21M9 10.5V21M13 10.5V21M17 10.5V21M19 10.5V21M12 3L3 10.5h18L12 3z"
        stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const METHODS = [
  { id: 'card',     label: '카드',       Icon: ({ active }) => <CardIcon active={active} /> },
  { id: 'toss',     label: '토스페이',   Icon: ({ active }) => <IconCircle bg={active ? '#0064FF' : '#D1D5DB'} text="T" dark={false} /> },
  { id: 'kakao',    label: '카카오페이', Icon: ({ active }) => <IconCircle bg={active ? '#FEE500' : '#D1D5DB'} text="K" dark={active} /> },
  { id: 'naver',    label: '네이버페이', Icon: ({ active }) => <IconCircle bg={active ? '#03C75A' : '#D1D5DB'} text="N" dark={false} /> },
  { id: 'transfer', label: '계좌이체',   Icon: ({ active }) => <BankIcon active={active} /> },
];

// ── Sub-components ─────────────────────────────────────────────────────────

function FieldLabel({ children }) {
  return <label className="block text-[11.5px] font-medium text-[#767676] mb-1.5">{children}</label>;
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="text-[11px] text-[#FF3B30] mt-1">{msg}</p>;
}

function TossInput({ hasError, ...props }) {
  return (
    <input
      {...props}
      className={`w-full h-11 px-3.5 rounded-xl bg-[#F5F6F7] text-[13.5px] text-[#191919] placeholder-[#C0C8D0] outline-none transition
        focus:ring-2 focus:ring-[#0064FF]/30 focus:bg-white
        ${hasError ? 'ring-2 ring-[#FF3B30]/40' : ''}`}
    />
  );
}

function CardForm({ form, setField, errors }) {
  return (
    <div className="space-y-3.5 mt-4">
      <div>
        <FieldLabel>카드번호</FieldLabel>
        <TossInput
          type="text" inputMode="numeric"
          placeholder="0000 0000 0000 0000"
          value={form.number}
          onChange={e => setField('number', fmtCard(e.target.value))}
          hasError={!!errors.number}
          style={{ fontFamily: 'monospace', letterSpacing: '0.12em' }}
        />
        <FieldError msg={errors.number} />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <FieldLabel>유효기간</FieldLabel>
          <TossInput
            type="text" inputMode="numeric" placeholder="MM / YY"
            value={form.expiry} onChange={e => setField('expiry', fmtExpiry(e.target.value))}
            hasError={!!errors.expiry}
          />
          <FieldError msg={errors.expiry} />
        </div>
        <div>
          <FieldLabel>CVC</FieldLabel>
          <TossInput
            type="password" inputMode="numeric" placeholder="•••" maxLength={4}
            value={form.cvc} onChange={e => setField('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))}
            hasError={!!errors.cvc}
          />
          <FieldError msg={errors.cvc} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <FieldLabel>카드 비밀번호 앞 2자리</FieldLabel>
          <div className="flex items-center gap-1.5">
            <TossInput
              type="password" inputMode="numeric" placeholder="••" maxLength={2}
              value={form.pw} onChange={e => setField('pw', e.target.value.replace(/\D/g, '').slice(0, 2))}
            />
            <span className="text-[16px] text-[#C0C8D0] font-bold shrink-0">••</span>
          </div>
        </div>
        <div>
          <FieldLabel>생년월일 6자리</FieldLabel>
          <TossInput
            type="text" inputMode="numeric" placeholder="YYMMDD" maxLength={6}
            value={form.birth} onChange={e => setField('birth', e.target.value.replace(/\D/g, '').slice(0, 6))}
            hasError={!!errors.birth}
          />
          <FieldError msg={errors.birth} />
        </div>
      </div>
    </div>
  );
}

const APP_CFG = {
  toss:     { bg: '#0064FF', text: 'T', dark: false, name: '토스페이' },
  kakao:    { bg: '#FEE500', text: 'K', dark: true,  name: '카카오페이' },
  naver:    { bg: '#03C75A', text: 'N', dark: false, name: '네이버페이' },
};

function AppPayForm({ method }) {
  if (method === 'transfer') {
    return (
      <div className="mt-4 bg-[#F5F6F7] rounded-2xl p-4 space-y-3">
        <p className="text-[12.5px] font-semibold text-[#191919]">무통장 입금 계좌</p>
        <div className="space-y-2">
          {[['은행', '카카오뱅크'], ['계좌번호', '3333-02-1234567'], ['예금주', '(주)Gitfolio']].map(([k, v]) => (
            <div key={k} className="flex justify-between text-[12.5px]">
              <span className="text-[#767676]">{k}</span>
              <span className="font-semibold text-[#191919]" style={{ fontFamily: k === '계좌번호' ? 'monospace' : undefined }}>{v}</span>
            </div>
          ))}
        </div>
        <div className="flex items-start gap-1.5 pt-1 border-t border-[#E8EAED]">
          <span className="text-[#FF6B35] text-[11px] font-semibold shrink-0">!</span>
          <p className="text-[11px] text-[#767676] leading-relaxed">입금 확인까지 최대 10분이 소요될 수 있습니다. 미입금 시 주문이 자동 취소됩니다.</p>
        </div>
      </div>
    );
  }

  const cfg = APP_CFG[method];
  return (
    <div className="mt-4 flex flex-col items-center py-5">
      <div style={{ background: cfg.bg }} className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3 shadow-md">
        <span className={`text-2xl font-black ${cfg.dark ? 'text-[#191919]' : 'text-white'}`}>{cfg.text}</span>
      </div>
      <p className="text-[14px] font-semibold text-[#191919] mb-1">{cfg.name}로 결제</p>
      <p className="text-[12px] text-[#767676] text-center mb-5 leading-relaxed">결제하기 버튼을 누르면<br />등록된 수단으로 즉시 결제됩니다.</p>
      <div className="w-full bg-[#F5F6F7] rounded-xl px-4 py-3 flex items-center gap-3">
        <div style={{ background: cfg.bg }} className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
          <span className={`text-sm font-black ${cfg.dark ? 'text-[#191919]' : 'text-white'}`}>{cfg.text}</span>
        </div>
        <div>
          <p className="text-[12px] font-semibold text-[#191919]">{cfg.name} 간편결제</p>
          <p className="text-[11px] text-[#767676]">등록된 카드로 즉시 결제</p>
        </div>
        <svg className="w-4 h-4 text-[#B0B8C1] ml-auto shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>
    </div>
  );
}

// ── Layout helpers ─────────────────────────────────────────────────────────

function Overlay({ children }) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4">
      {children}
    </div>
  );
}

function Window({ children, className = '' }) {
  return (
    <div className={`w-[460px] max-w-full rounded-2xl bg-white shadow-[0_24px_64px_rgba(0,0,0,0.22)] ${className}`}>
      {children}
    </div>
  );
}

// ── Main modal ─────────────────────────────────────────────────────────────

export default function TossPaymentModal({ item, onClose, onSuccess }) {
  const [method, setMethod] = useState('card');
  const [step, setStep] = useState('pay');
  const [form, setForm] = useState({ number: '', expiry: '', cvc: '', pw: '', birth: '' });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [txId, setTxId] = useState('');

  const allMethods = METHODS;

  function setField(key, val) {
    setForm(p => ({ ...p, [key]: val }));
    setErrors(p => ({ ...p, [key]: undefined }));
  }

  function validate() {
    const e = {};
    if (method === 'card') {
      if (form.number.replace(/\s/g, '').length < 16) e.number = '카드 번호 16자리를 입력해주세요';
      if (form.expiry.length < 5) e.expiry = '유효기간을 입력해주세요';
      if (form.cvc.length < 3) e.cvc = 'CVC를 입력해주세요';
      if (form.birth.length < 6) e.birth = '생년월일 6자리를 입력해주세요';
    }
    if (!agree) e.agree = '결제 약관에 동의해주세요';
    return e;
  }

  function handlePay() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setStep('loading');
    setTimeout(() => { setTxId(genTxId()); setStep('success'); }, 2600);
  }

  // ── Loading ──
  if (step === 'loading') {
    return (
      <Overlay>
        <Window className="flex flex-col items-center justify-center py-20 px-8">
          <div className="relative w-12 h-12 mb-7">
            <div className="absolute inset-0 rounded-full border-[3px] border-[#E8EAED]" />
            <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#0064FF] animate-spin" />
            <div className="absolute inset-[6px] rounded-full bg-[#EEF4FF] flex items-center justify-center">
              <span className="text-[8px] font-black text-[#0064FF]">T</span>
            </div>
          </div>
          <p className="text-[15px] font-semibold text-[#191919]">결제 처리 중</p>
          <p className="text-[12.5px] text-[#767676] mt-1.5">잠시만 기다려주세요...</p>
        </Window>
      </Overlay>
    );
  }

  // ── Success ──
  if (step === 'success') {
    const methodLabel = allMethods.find(m => m.id === method)?.label ?? method;
    const now = new Date().toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' });
    const isTransfer = method === 'transfer';
    return (
      <Overlay>
        <Window className="py-10 px-7">
          <div className="flex flex-col items-center mb-6">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 ${isTransfer ? 'bg-[#FFF8EE]' : 'bg-[#EEF4FF]'}`}>
              {isTransfer ? (
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="#FF9500" strokeWidth="2" />
                  <line x1="12" y1="8" x2="12" y2="13" stroke="#FF9500" strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="12" cy="16" r="1.1" fill="#FF9500" />
                </svg>
              ) : (
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <polyline points="20 6 9 17 4 12" stroke="#0064FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <p className="text-[20px] font-bold text-[#191919]">{isTransfer ? '입금 대기 중' : '결제 완료'}</p>
            <p className="text-[13px] text-[#767676] mt-1">{item.name}</p>
          </div>

          {isTransfer && (
            <div className="flex items-start gap-2.5 bg-[#FFF8EE] rounded-xl px-4 py-3 mb-4">
              <span className="text-[#FF9500] text-[13px] font-bold shrink-0 mt-0.5">!</span>
              <p className="text-[12px] text-[#767676] leading-relaxed">
                입금 확인 후 이용권이 자동으로 충전됩니다.<br />
                미입금 시 주문이 자동 취소됩니다.
              </p>
            </div>
          )}

          <div className="bg-[#F5F6F7] rounded-2xl p-4 space-y-2.5 mb-6">
            {[
              ['결제금액', `${item.price.toLocaleString()}원`],
              ['결제수단', methodLabel],
              [isTransfer ? '주문일시' : '결제일시', now],
              ['주문번호', txId],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center text-[12.5px]">
                <span className="text-[#767676]">{k}</span>
                <span
                  className="font-semibold text-[#191919]"
                  style={{ fontFamily: k === '주문번호' ? 'monospace' : undefined, fontSize: k === '주문번호' ? '11.5px' : undefined }}
                >
                  {v}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => { if (!isTransfer) onSuccess?.(); onClose(); }}
            className={`w-full h-12 rounded-xl text-[14px] font-semibold transition-colors ${
              isTransfer
                ? 'bg-[#FF9500] text-white hover:bg-[#E08500]'
                : 'bg-[#0064FF] text-white hover:bg-[#0051D0]'
            }`}
          >
            확인
          </button>
        </Window>
      </Overlay>
    );
  }

  // ── Pay ──
  return (
    <Overlay>
      <Window className="max-h-[90vh] overflow-y-auto no-scrollbar">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8EAED] sticky top-0 bg-white z-10 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#0064FF] flex items-center justify-center">
              <span className="text-[8px] font-black text-white select-none">T</span>
            </div>
            <span className="text-[13.5px] font-bold text-[#191919]">토스페이먼츠</span>
            <span className="text-[10px] text-[#B0B8C1] ml-0.5 font-medium">Checkout</span>
            <span className="text-[10px] font-bold text-white bg-[#FF3B30] rounded px-1.5 py-0.5 ml-1">데모</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[#F5F6F7] transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#767676" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="px-6 pt-5">
          <DemoCardWarning />
        </div>

        {/* Order summary */}
        <div className="px-6 py-5 border-b border-[#E8EAED]">
          <p className="text-[11.5px] text-[#767676] mb-0.5">Gitfolio</p>
          <p className="text-[15px] font-semibold text-[#191919] mb-3">{item.name}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-[26px] font-bold tracking-tight text-[#191919]">
              {item.price.toLocaleString()}
            </span>
            <span className="text-[16px] font-semibold text-[#191919]">원</span>
          </div>
        </div>

        {/* Payment methods */}
        <div className="px-6 pt-5 pb-2">
          <p className="text-[11px] font-semibold text-[#767676] uppercase tracking-wider mb-3">결제수단</p>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
            {allMethods.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setMethod(id); setErrors({}); }}
                className={`flex-shrink-0 flex flex-col items-center gap-1.5 w-[72px] py-2.5 rounded-xl border text-[10.5px] font-medium transition-all ${
                  method === id
                    ? 'border-[#0064FF] bg-[#EEF4FF] text-[#0064FF]'
                    : 'border-[#E8EAED] text-[#767676] hover:border-[#C9D2E0] hover:bg-[#FAFAFA]'
                }`}
              >
                <Icon active={method === id} />
                <span className="leading-tight text-center whitespace-nowrap">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="px-6 pb-5">
          {method === 'card'
            ? <CardForm form={form} setField={setField} errors={errors} />
            : <AppPayForm method={method} />
          }
        </div>

        {/* Terms + Pay button */}
        <div className="px-6 pb-6 pt-4 border-t border-[#E8EAED]">
          <div className="flex items-center gap-2.5 mb-1">
            <button
              type="button"
              onClick={() => { setAgree(p => !p); setErrors(p => ({ ...p, agree: undefined })); }}
              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                agree ? 'bg-[#0064FF] border-[#0064FF]' : errors.agree ? 'border-[#FF3B30]' : 'border-[#C9D2E0]'
              }`}
            >
              {agree && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
            <span className="text-[12.5px] text-[#191919]">결제대행 서비스 이용약관에 동의합니다</span>
            <span className="text-[11px] text-[#0064FF] ml-auto shrink-0 cursor-pointer hover:underline">전체보기</span>
          </div>
          {errors.agree && <p className="text-[11px] text-[#FF3B30] mb-3 ml-7">{errors.agree}</p>}

          <button
            type="button"
            onClick={handlePay}
            className="mt-4 w-full h-12 rounded-xl bg-[#0064FF] text-white text-[14.5px] font-semibold hover:bg-[#0051D0] active:bg-[#003DB3] transition-colors"
          >
            {item.price.toLocaleString()}원 결제하기
          </button>

          <p className="text-[10.5px] text-[#B0B8C1] text-center mt-3">
            데모 결제창입니다 · 실제 결제 및 정보 전송이 이루어지지 않습니다
          </p>
        </div>

      </Window>
    </Overlay>
  );
}
