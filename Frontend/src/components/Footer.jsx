import React, { useState } from 'react';

const LINKS = [
  { label: '이용약관' },
  { label: '개인정보처리방침', bold: true },
  { label: '사업자정보확인' },
  { label: '고객센터' },
];

export default function Footer() {
  const [expanded, setExpanded] = useState(false);

  return (
    <footer className="w-full border-t border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#111111] mt-auto">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 py-8">

        {/* 상단 링크 + 고객센터 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {LINKS.map((l, i) => (
              <React.Fragment key={l.label}>
                {i > 0 && <span className="text-neutral-300 dark:text-neutral-700 select-none">·</span>}
                <button
                  type="button"
                  className={`text-[12px] hover:underline transition-colors ${
                    l.bold
                      ? 'font-semibold text-neutral-700 dark:text-neutral-200'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {l.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          <a
            href="tel:02-123-4567"
            className="inline-flex items-center gap-2 text-[12px] text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
          >
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.18 1.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.56-1.56a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
            </svg>
            고객센터 02-123-4567
            <span className="text-[11px] text-neutral-400 dark:text-neutral-500">평일 10:00 – 18:00</span>
          </a>
        </div>

        {/* 사업자 정보 토글 */}
        <div>
          <button
            type="button"
            onClick={() => setExpanded((p) => !p)}
            className="inline-flex items-center gap-1.5 text-[12px] text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors mb-2"
          >
            <span className="font-medium">(주)깃들다</span>
            <span>사업자 정보</span>
            <svg
              className={`w-3 h-3 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {expanded && (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-1 mt-2 mb-4">
              {[
                ['상호명', '(주)깃들다'],
                ['대표자', '추서림, 한현서'],
                ['사업자등록번호', '123-45-67890'],
                ['통신판매업신고번호', '제2024-서울강남-04521호'],
                ['주소', '서울특별시 강남구 테헤란로 427, 8층 (삼성동, 위워크타워)'],
                ['대표전화', '02-321-7653'],
                ['팩스', '02-6925-1234'],
                ['이메일', 'support@gitdda.co.kr'],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-2 text-[11.5px]">
                  <dt className="text-neutral-400 dark:text-neutral-500 shrink-0 w-[120px]">{k}</dt>
                  <dd className="text-neutral-600 dark:text-neutral-300 break-all">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* 하단 카피라이트 + 주의문구 */}
        <div className="border-t border-neutral-100 dark:border-neutral-800 pt-5 space-y-2">
          <p className="text-[11px] text-neutral-400 dark:text-neutral-500 leading-relaxed">
            (주)깃들다는 통신판매중개자로서 거래 당사자가 아니며, 판매자가 등록한 상품 및 거래에 대한 의무와 책임은 판매자에게 있습니다.
          </p>
          <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
            © {new Date().getFullYear()} Gitdda Inc. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}
