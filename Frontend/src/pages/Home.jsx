import React, { useEffect, useState } from 'react';
import RevealSection from '../components/RevealSection.jsx';

function useHeroReveal() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60);
    return () => clearTimeout(t);
  }, []);
  return visible;
}

function heroStyle(visible, delay) {
  return {
    opacity: visible ? 1 : 0,
    transform: `translateY(${visible ? 0 : 28}px) scale(${visible ? 1 : 0.97})`,
    filter: `blur(${visible ? 0 : 4}px)`,
    transition: [
      `opacity 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}ms`,
      `transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}ms`,
      `filter 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}ms`,
    ].join(', '),
    willChange: 'opacity, transform',
  };
}

export default function Home({ onStart }) {
  const heroVisible = useHeroReveal();

  return (
    <div className="w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] text-neutral-900 dark:text-white transition-colors">

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 pt-28 pb-32 text-center">
        <h1
          style={heroStyle(heroVisible, 0)}
          className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.12] text-neutral-900 dark:text-white"
        >
          포트폴리오의
          <br />
          새로운 기준.
        </h1>
        <p
          style={heroStyle(heroVisible, 140)}
          className="mt-7 text-lg sm:text-xl font-medium text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-2xl mx-auto"
        >
          Gitfolio는 취준생들의 수고로움을 덜고,
          <br />
          포트폴리오를 더 효율적으로 정리하는 것을 추구합니다.
        </p>
        <div style={heroStyle(heroVisible, 280)} className="mt-10">
          <button
            type="button"
            onClick={onStart}
            className="rounded-full bg-[#0066CC] hover:bg-[#0055B3] text-white px-9 py-4 text-base font-semibold shadow-lg shadow-blue-600/20 transition-all hover:scale-[1.02]"
          >
            지금 시작하기
          </button>
        </div>
      </section>

      {/* Steps Section */}
      <div className="max-w-6xl mx-auto px-6 pb-32 space-y-32">

        {/* STEP 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealSection className="lg:col-span-5 space-y-4" delay={0}>
            <p className="text-xs font-extrabold tracking-widest text-[#0066CC] uppercase">STEP 1</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">깃허브 로그인</h2>
            <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
              복잡한 회원가입 없이 기존 GitHub 계정으로 3초만에 시작하세요. 안전하게 연동하여 당신의 레포지토리를 불러옵니다.
            </p>
          </RevealSection>

          <RevealSection className="lg:col-span-7 flex justify-center lg:justify-end" delay={180}>
            <div className="w-full max-w-md rounded-[2rem] bg-white dark:bg-[#1C1C1E] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-neutral-200/60 dark:border-neutral-800">
              <div className="flex items-center gap-2 mb-7">
                <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
              </div>
              <div className="space-y-3.5">
                <div className="h-11 rounded-xl bg-[#F2F2F7] dark:bg-neutral-800" />
                <div className="h-11 rounded-xl bg-[#F2F2F7] dark:bg-neutral-800" />
                <div className="h-12 rounded-xl bg-[#1D1D1F] dark:bg-neutral-700" />
              </div>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                <span className="text-xs text-neutral-400">또는</span>
                <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
              </div>
              <div className="h-12 rounded-xl bg-[#1D1D1F] dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center gap-2 text-sm font-bold">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                GitHub로 로그인
              </div>
            </div>
          </RevealSection>
        </div>

        {/* STEP 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealSection className="lg:col-span-7 order-2 lg:order-1 flex justify-center lg:justify-start" delay={180}>
            <div className="w-full max-w-md rounded-[2rem] bg-white dark:bg-[#1C1C1E] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-neutral-200/60 dark:border-neutral-800">
              <div className="flex items-center gap-2 mb-6">
                <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
              </div>
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl border-2 border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800/70 flex items-center justify-between">
                  <span className="text-sm font-bold">Zephyr</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold">선택됨</span>
                </div>
                <div className="p-3.5 rounded-2xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between opacity-60">
                  <span className="text-sm font-medium">Cobalt</span>
                  <span className="text-xs text-neutral-400">TypeScript</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="py-2 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-center text-xs font-bold">표 형식</div>
                <div className="py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-center text-xs text-neutral-500">이미지 카드</div>
                <div className="py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-center text-xs text-neutral-500">요약 텍스트</div>
              </div>
            </div>
          </RevealSection>

          <RevealSection className="lg:col-span-5 order-1 lg:order-2 space-y-4" delay={0}>
            <p className="text-xs font-extrabold tracking-widest text-[#0066CC] uppercase">STEP 2</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">정리하기</h2>
            <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
              원하는 레포지토리만 선택하여 표, 이미지 카드, 요약 텍스트 등 원하는 포맷으로 선택적인 깔끔한 정리가 가능합니다.
            </p>
          </RevealSection>
        </div>

        {/* STEP 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealSection className="lg:col-span-5 space-y-4" delay={0}>
            <p className="text-xs font-extrabold tracking-widest text-[#0066CC] uppercase">STEP 3</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">분석결과</h2>
            <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
              분석결과를 깔끔한 보고서와 카드 형식으로 확인할 수 있으며, 클릭 한 번으로 CSV·이미지·PDF 파일로 즉시 저장할 수 있습니다.
            </p>
          </RevealSection>

          <RevealSection className="lg:col-span-7 flex justify-center lg:justify-end" delay={180}>
            <div className="w-full max-w-md rounded-[2rem] bg-white dark:bg-[#1C1C1E] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-neutral-200/60 dark:border-neutral-800">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                  <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                  <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800">다운로드 ↓</span>
              </div>
              <div className="space-y-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs text-neutral-400">REPORT</p>
                    <p className="text-lg font-extrabold">Zephyr 기여도 분석</p>
                  </div>
                  <span className="text-2xl font-extrabold text-[#0066CC]">83%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                  <div className="h-full w-5/6 rounded-full bg-neutral-900 dark:bg-white" />
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-neutral-800/80">
                    <p className="text-[11px] text-neutral-400">누적 커밋</p>
                    <p className="text-sm font-bold mt-0.5">124 Commits</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-neutral-800/80">
                    <p className="text-[11px] text-neutral-400">핵심 스택</p>
                    <p className="text-sm font-bold mt-0.5">Next.js · Go</p>
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>

        {/* STEP 4 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealSection className="lg:col-span-7 order-2 lg:order-1 flex justify-center lg:justify-start" delay={180}>
            <div className="w-full max-w-md rounded-[2rem] bg-white dark:bg-[#1C1C1E] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-neutral-200/60 dark:border-neutral-800">
              <div className="flex items-center gap-2 mb-6">
                <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
              </div>
              <div className="space-y-2.5">
                {['Zephyr · 26.11.28', 'Cobalt · 26.11.26', 'Nexora · 26.11.22'].map((row, idx) => (
                  <div key={row} className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#F5F5F7] dark:bg-neutral-800/80">
                    <span className="text-xs font-semibold">{row}</span>
                    <span className={`text-[11px] font-bold ${idx === 0 ? 'text-red-500' : 'text-neutral-400'}`}>
                      {idx === 0 ? '2중 안전 삭제' : '보관됨'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>

          <RevealSection className="lg:col-span-5 order-1 lg:order-2 space-y-4" delay={0}>
            <p className="text-xs font-extrabold tracking-widest text-[#0066CC] uppercase">STEP 4</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">내역 관리</h2>
            <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed">
              기간·형식·프로젝트별 필터로 생성 내역을 한눈에 조회하고, 2중 확인 절차로 실수 없는 안전한 삭제가 가능합니다.
            </p>
          </RevealSection>
        </div>
      </div>

      {/* 하단 CTA 섹션 */}
      <RevealSection>
        <section className="max-w-5xl mx-auto px-6 pb-32 text-center">
          <div className="rounded-[2.5rem] bg-white dark:bg-[#1C1C1E] px-8 py-16 sm:py-20 shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-neutral-200/60 dark:border-neutral-800">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              직관적인 자료를
              <br />
              마음껏 활용해보세요.
            </h2>
            <p className="mt-5 text-base sm:text-lg text-neutral-500 dark:text-neutral-400 max-w-xl mx-auto">
              당신의 코드와 커밋 히스토리가 가장 설득력 있는 포트폴리오가 됩니다. 지금 바로 첫 번째 레포지토리를 분석해보세요.
            </p>
            <div className="mt-9">
              <button
                type="button"
                onClick={onStart}
                className="rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-8 py-4 text-sm sm:text-base font-bold hover:opacity-90 transition-opacity"
              >
                레포지토리 분석하러 가기
              </button>
            </div>
          </div>
        </section>
      </RevealSection>
    </div>
  );
}
