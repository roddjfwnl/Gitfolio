const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function fetchMe(token) {
  const res = await fetch(`${BASE_URL}/auth/me`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error('인증 실패');
  return res.json();
}

export async function fetchRepositories(token) {
  const res = await fetch(`${BASE_URL}/github/repos`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error('레포지토리 조회 실패');
  const data = await res.json();
  return data.repositories;
}

export async function revokeToken(token) {
  await fetch(`${BASE_URL}/auth/logout`, {
    method: 'POST',
    headers: authHeaders(token),
  }).catch(() => {});
}

export async function analyzeRepository(token, { owner, repo, format, customFocus, companyTrait, targetDirection }) {
  const res = await fetch(`${BASE_URL}/analyze`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ owner, repo, format, customFocus, companyTrait, targetDirection }),
  });
  if (!res.ok) throw new Error('분석 실패');
  const data = await res.json();
  return data.report;
}
