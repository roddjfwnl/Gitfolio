import React from 'react';

// 사이트 최상단 데모 안내 배너
export function DemoBanner() {
  return (
    <div className="w-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-100 text-center text-[12px] leading-snug px-4 py-2">
      학교 과제용 <strong>데모 사이트</strong>입니다. 이용권 결제는 실제로 이루어지지 않습니다.
    </div>
  );
}

// 카드 입력 폼 위에 붙이는 경고
export function DemoCardWarning() {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40 px-3.5 py-3 text-[12px] leading-relaxed text-red-700 dark:text-red-300">
      <strong>데모 결제창입니다.</strong> 실제 결제가 되지 않으며, 입력한 정보는 어디에도 전송되지 않습니다.
      <br />
      <strong>실제 카드 정보를 입력하지 마세요.</strong> 아무 숫자나 입력해도 됩니다.
    </div>
  );
}
