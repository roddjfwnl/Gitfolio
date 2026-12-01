import React, { useEffect, useRef, useState } from 'react';
import {
  downloadAsCSV,
  downloadAsPDF,
  downloadAsSVG,
} from '../utils/downloadHelper.js';

export default function Result({ report, onGoAnalyze, onGoHistory, onShowModal }) {
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setDownloadMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!report) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <p className="text-base font-semibold text-neutral-900 dark:text-white">
            아직 생성된 분석 보고서가 없습니다.
          </p>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            분석하기 탭에서 레포지토리를 선택하고 정리를 시작해보세요.
          </p>
          <button
            type="button"
            onClick={onGoAnalyze}
            className="mt-6 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-7 py-2.5 text-sm font-semibold hover:opacity-85 transition-opacity"
          >
            분석하기 이동
          </button>
        </div>
      </div>
    );
  }

  const handleDownload = (type) => {
    setDownloadMenuOpen(false);
    if (type === 'csv') {
      downloadAsCSV(report);
      onShowModal({ title: '다운로드 완료', message: `${report.repoName} 분석 표(CSV) 파일이 저장되었습니다.` });
    } else if (type === 'svg') {
      downloadAsSVG(report);
      onShowModal({ title: '다운로드 완료', message: `${report.repoName} 요약 이미지 카드(SVG)가 저장되었습니다.` });
    } else if (type === 'pdf') {
      downloadAsPDF();
    }
  };

  const downloadItems = [
    { key: 'csv', label: '표 데이터 (.CSV)' },
    { key: 'svg', label: '이미지 카드 (.SVG)' },
    { key: 'pdf', label: 'PDF 저장 / 인쇄' },
  ];

  return (
    <div className="min-h-[calc(100vh-3.5rem)] w-full bg-[#F5F5F7] dark:bg-[#0D0D0F] py-14 px-4 sm:px-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-7">

        {/* 상단 내비 */}
        <div className="no-print flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-1.5">Result</p>
            <h1 className="text-[1.75rem] font-semibold tracking-tight text-neutral-900 dark:text-white leading-tight">
              최신 분석 보고서
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {onGoHistory && (
              <button
                type="button"
                onClick={onGoHistory}
                className="shrink-0 h-9 px-4 rounded-full text-[12px] font-medium bg-white dark:bg-[#1C1C1E] text-neutral-700 dark:text-neutral-300 ring-1 ring-black/[0.08] dark:ring-white/[0.08] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                목록으로
              </button>
            )}
            <button
              type="button"
              onClick={onGoAnalyze}
              className="shrink-0 h-9 px-4 rounded-full text-[12px] font-medium bg-white dark:bg-[#1C1C1E] text-neutral-700 dark:text-neutral-300 ring-1 ring-black/[0.08] dark:ring-white/[0.08] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              새 레포지토리 분석
            </button>
          </div>
        </div>

        {/* 보고서 본문 */}
        <article className="print-area rounded-2xl bg-white dark:bg-[#1C1C1E] ring-1 ring-black/[0.06] dark:ring-white/[0.06] overflow-hidden">

          {/* 헤더 */}
          <div className="px-7 sm:px-10 pt-9 pb-8 border-b border-black/[0.05] dark:border-white/[0.05]">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-flex h-6 items-center px-2.5 rounded-md text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                    {report.format}
                  </span>
                  <span className="text-[11px] text-neutral-400">{report.date}</span>
                </div>
                <h2 className="text-3xl sm:text-[2.25rem] font-semibold tracking-tight text-neutral-900 dark:text-white leading-tight">
                  {report.repoName}
                </h2>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {report.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex h-6 items-center px-2.5 rounded-md text-[11px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div ref={menuRef} className="no-print relative self-start shrink-0">
                <button
                  type="button"
                  onClick={() => setDownloadMenuOpen((p) => !p)}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-[12px] font-semibold hover:opacity-85 transition-opacity"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  다운로드
                </button>

                {downloadMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-white/90 dark:bg-[#2C2C2E]/90 backdrop-blur-xl ring-1 ring-black/[0.07] dark:ring-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.1)] overflow-hidden z-30">
                    {downloadItems.map((item, i) => (
                      <React.Fragment key={item.key}>
                        {i > 0 && <div className="h-px bg-black/[0.05] dark:bg-white/[0.06]" />}
                        <button
                          type="button"
                          onClick={() => handleDownload(item.key)}
                          className="w-full text-left px-4 py-2.5 text-[12px] font-medium text-neutral-800 dark:text-neutral-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
                        >
                          {item.label}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 핵심 지표 — 구분선 방식 */}
          <div className="grid grid-cols-3 divide-x divide-black/[0.05] dark:divide-white/[0.05] border-b border-black/[0.05] dark:border-white/[0.05]">
            {[
              { label: '전체 기여도', value: report.contributionRate },
              { label: '분석된 커밋', value: `${report.commitCount}회` },
              { label: '생성 포맷', value: report.format },
            ].map((m) => (
              <div key={m.label} className="px-6 py-5">
                <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1.5">{m.label}</p>
                <p className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-white">{m.value}</p>
              </div>
            ))}
          </div>

          {/* 본문 */}
          <div className="px-7 sm:px-10 py-9 space-y-10">

            <section>
              <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-4">핵심 성과 요약</p>
              <p className="text-[15px] leading-[1.8] text-neutral-700 dark:text-neutral-300">
                {report.summary}
              </p>
            </section>

            {report.format === '이미지 카드' ? (
              <section>
                <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-4">영역별 코드 기여 비중</p>
                <div className="rounded-2xl bg-neutral-950 text-white p-7 sm:p-9 space-y-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-500 mb-1">Architecture Breakdown</p>
                      <p className="text-lg font-semibold">{report.repoName}</p>
                    </div>
                    <span className="shrink-0 text-[11px] px-3 py-1 rounded-full bg-white/[0.08] font-medium text-neutral-400">
                      Verified by Gitfolio
                    </span>
                  </div>
                  <div className="space-y-5">
                    {(report.chartData || []).map((item) => (
                      <div key={item.label}>
                        <div className="flex justify-between text-[12px] font-medium mb-2">
                          <span className="text-neutral-400">{item.label}</span>
                          <span className="text-white">{item.value}%</span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-white/[0.1] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-white transition-all"
                            style={{ width: `${item.value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ) : (
              <section>
                <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-neutral-400 mb-4">모듈별 상세 기여 내역</p>
                <div className="rounded-xl overflow-hidden ring-1 ring-black/[0.07] dark:ring-white/[0.07]">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-neutral-50 dark:bg-neutral-800/60 border-b border-black/[0.06] dark:border-white/[0.06]">
                        <th className="py-3 px-5 text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-500">모듈</th>
                        <th className="py-3 px-5 text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-500">담당 역할</th>
                        <th className="py-3 px-5 text-right text-[11px] font-semibold tracking-[0.06em] uppercase text-neutral-500">기여도</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                      {(report.tableRows || []).map((row, idx) => (
                        <tr key={idx} className="hover:bg-neutral-50/80 dark:hover:bg-neutral-800/30 transition-colors">
                          <td className="py-3.5 px-5 text-sm font-semibold text-neutral-900 dark:text-white whitespace-nowrap">
                            {row.module}
                          </td>
                          <td className="py-3.5 px-5 text-sm text-neutral-600 dark:text-neutral-400">
                            {row.role}
                          </td>
                          <td className="py-3.5 px-5 text-sm font-semibold text-right text-neutral-900 dark:text-white">
                            {row.contribution}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

          </div>
        </article>
      </div>
    </div>
  );
}
