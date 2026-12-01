import Anthropic from '@anthropic-ai/sdk';

function sanitizeSensitiveText(text) {
  return text
    .replace(/(api[_-]?key|secret|password|token)\s*[:=]\s*['"]?[a-zA-Z0-9_\-]+['"]?/gi, '$1=[REDACTED]')
    .replace(/ghp_[a-zA-Z0-9]{36}/g, '[GITHUB_TOKEN_REDACTED]');
}

function getDateStr() {
  const now = new Date();
  return `${String(now.getFullYear()).slice(-2)}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
}

function parseJson(raw) {
  const text = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
  return JSON.parse(text);
}

export async function generatePortfolioReport(repoDetails, format = '표', customFocus = '', companyTrait = '', targetDirection = '') {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY가 설정되지 않았습니다.');
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const totalBytes = Object.values(repoDetails.languages).reduce((a, v) => a + v, 0) || 1;

  const languageBreakdown = Object.entries(repoDetails.languages)
    .map(([lang, bytes]) => `${lang} ${Math.round((bytes / totalBytes) * 100)}%`)
    .join(', ');

  const commitList = repoDetails.commits
    .map((c, i) => `${i + 1}. [${c.sha}] ${sanitizeSensitiveText(c.message.split('\n')[0])} — ${c.author} (${c.date.slice(0, 10)})`)
    .join('\n');

  const focusLine = customFocus ? `\n특히 "${customFocus}" 파트 위주로 분석해주세요.` : '';
  const companyLine = companyTrait ? `\n지원 기업 특성: ${companyTrait}` : '';
  const directionLine = targetDirection ? `\n보고서 작성 방향: ${targetDirection}` : '';

  const formatSchemas = {
    '표': {
      instruction: '모듈 및 기능 단위로 담당 역할과 기여도를 표로 정리해주세요. 커밋에서 실제 작업 내용을 추출해 의미 있는 모듈명을 붙이세요.',
      schema: `{
  "contributionRate": "예: 78%",
  "summary": "핵심 성과 2~3문장 (한국어)",
  "tableRows": [
    { "module": "모듈/기능명", "role": "담당 역할 상세 설명 (한국어)", "contribution": "예: 82%" }
  ]
}`,
    },
    '이미지 카드': {
      instruction: '언어 비중과 작업 영역별 기여 비중을 차트 데이터로 정리해주세요. value는 0~100 사이 정수이며 모든 항목의 합이 100에 가깝게 맞춰주세요.',
      schema: `{
  "contributionRate": "예: 78%",
  "summary": "핵심 성과 2~3문장 (한국어)",
  "chartData": [
    { "label": "영역 또는 기술명", "value": 숫자 }
  ]
}`,
    },
    '요약 텍스트': {
      instruction: '이력서·자기소개서에 바로 쓸 수 있는 서술형 요약을 작성해주세요. 그리고 핵심 역할을 항목별로 분리해주세요.',
      schema: `{
  "contributionRate": "예: 78%",
  "summary": "이력서용 서술형 요약 3~5문장 (한국어, 1인칭)",
  "tableRows": [
    { "module": "핵심 역할 항목", "role": "상세 내용 (한국어)", "contribution": "예: 100%" }
  ]
}`,
    },
  };

  const { instruction, schema } = formatSchemas[format] || formatSchemas['표'];

  const prompt = `당신은 GitHub 커밋 이력을 분석해 개발자 포트폴리오 보고서를 작성하는 전문가입니다.

## 레포지토리
- 이름: ${repoDetails.name}
- 설명: ${repoDetails.description || '없음'}
- 언어 비중: ${languageBreakdown}
- 분석된 커밋 수: ${repoDetails.commitCount}개${focusLine}${companyLine}${directionLine}

## 커밋 이력
${commitList}

## 작업 지시
${instruction}

JSON만 반환하세요. 마크다운 코드블록 없이 순수 JSON만 출력하세요:
${schema}`;

  const response = await client.messages.create({
    model: 'claude-opus-4-7',
    max_tokens: 1500,
    messages: [{ role: 'user', content: prompt }],
  });

  const parsed = parseJson(response.content[0].text);

  const palette = ['#171717', '#525252', '#A3A3A3', '#D4D4D4', '#737373'];

  const chartData = parsed.chartData
    ? parsed.chartData.map((item, idx) => ({ ...item, color: palette[idx] || '#D4D4D4' }))
    : Object.entries(repoDetails.languages).map(([lang, bytes], idx) => ({
        label: lang,
        value: Math.round((bytes / totalBytes) * 100),
        color: palette[idx] || '#D4D4D4',
      }));

  return {
    id: Date.now(),
    repoName: repoDetails.name,
    format,
    date: getDateStr(),
    techStack: Object.keys(repoDetails.languages),
    contributionRate: parsed.contributionRate || '—',
    commitCount: repoDetails.commitCount,
    summary: parsed.summary || '',
    tableRows: parsed.tableRows || [],
    chartData,
  };
}
