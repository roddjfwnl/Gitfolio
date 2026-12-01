export function downloadAsCSV(item) {
  const headers = ['프로젝트명', '분석일자', '출력형식', '기술스택', '기여도', '커밋수', '핵심요약'];
  const mainRow = [
    item.repoName,
    item.date,
    item.format,
    item.techStack.join(' / '),
    item.contributionRate,
    `${item.commitCount}회`,
    `"${item.summary.replace(/"/g, '""')}"`,
  ];

  const subHeaders = ['', '', '세부 모듈', '담당 역할', '모듈 기여도'];
  const subRows = (item.tableRows || []).map((r) => [
    '',
    '',
    `"${r.module}"`,
    `"${r.role}"`,
    r.contribution,
  ]);

  const csvContent =
    '\uFEFF' +
    [headers.join(','), mainRow.join(','), '', subHeaders.join(','), ...subRows.map((r) => r.join(','))].join(
      '\n'
    );

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Gitfolio_${item.repoName}_${item.date}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadAsSVG(item) {
  const stacks = item.techStack.slice(0, 4).join('  ·  ');
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="460" viewBox="0 0 800 460">
  <rect width="800" height="460" rx="28" fill="#171717"/>
  <rect x="28" y="28" width="744" height="404" rx="20" fill="#262626" stroke="#404040" stroke-width="1"/>
  <text x="60" y="78" fill="#A3A3A3" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="2">Gitfolio PORTFOLIO CARD</text>
  <text x="60" y="132" fill="#FFFFFF" font-family="sans-serif" font-size="38" font-weight="800">${item.repoName}</text>
  <text x="60" y="168" fill="#D4D4D4" font-family="sans-serif" font-size="16">${stacks}</text>
  <line x1="60" y1="196" x2="740" y2="196" stroke="#404040" stroke-width="1"/>
  <text x="60" y="242" fill="#A3A3A3" font-family="sans-serif" font-size="14">기여도 (Contribution)</text>
  <text x="60" y="282" fill="#FFFFFF" font-family="sans-serif" font-size="32" font-weight="800">${item.contributionRate}</text>
  <text x="260" y="242" fill="#A3A3A3" font-family="sans-serif" font-size="14">누적 커밋 (Commits)</text>
  <text x="260" y="282" fill="#FFFFFF" font-family="sans-serif" font-size="32" font-weight="800">${item.commitCount} Commits</text>
  <text x="480" y="242" fill="#A3A3A3" font-family="sans-serif" font-size="14">분석 기준일</text>
  <text x="480" y="282" fill="#FFFFFF" font-family="sans-serif" font-size="28" font-weight="700">${item.date}</text>
  <foreignObject x="60" y="310" width="680" height="96">
    <div xmlns="http://www.w3.org/1999/xhtml" style="color:#E5E5E5;font-family:sans-serif;font-size:15px;line-height:1.5;">
      ${item.summary}
    </div>
  </foreignObject>
</svg>`.trim();

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Gitfolio_${item.repoName}_Card.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadAsPDF() {
  window.print();
}
