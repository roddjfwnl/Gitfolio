import axios from 'axios';

function createGitHubClient(token) {
  return axios.create({
    baseURL: 'https://api.github.com',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
    },
  });
}

// 로그인한 사용자의 레포지토리 목록 조회
export async function fetchUserRepositories(token) {
  const client = createGitHubClient(token);
  const { data } = await client.get('/user/repos', {
    params: { sort: 'updated', per_page: 30 },
  });

  return data.map((repo) => ({
    id: repo.id,
    name: repo.name,
    owner: repo.owner.login,
    description: repo.description || '설명이 등록되지 않은 레포지토리입니다.',
    language: repo.language || 'Unknown',
    stars: repo.stargazers_count,
    updatedAt: repo.updated_at.slice(2, 10).replace(/-/g, '.'),
  }));
}

// 한 레포에서 가져올 커밋의 최대 개수 (GitHub 요청 수와 AI 비용을 제한하기 위함)
const MAX_COMMITS = 1000;
const COMMITS_PER_PAGE = 100;

// 기본 브랜치의 커밋을 최신순으로 페이지를 넘겨 가며 전부(최대 MAX_COMMITS개) 가져온다
async function fetchAllCommits(client, owner, repo) {
  const commits = [];
  for (let page = 1; commits.length < MAX_COMMITS; page += 1) {
    let data;
    try {
      ({ data } = await client.get(`/repos/${owner}/${repo}/commits`, {
        params: { per_page: COMMITS_PER_PAGE, page },
      }));
    } catch (error) {
      // 커밋이 하나도 없는 빈 레포는 GitHub가 409를 반환한다
      if (error.response?.status === 409) return { commits: [], truncated: false };
      throw error;
    }
    commits.push(...data);
    if (data.length < COMMITS_PER_PAGE) return { commits, truncated: false };
  }
  return { commits: commits.slice(0, MAX_COMMITS), truncated: true };
}

// 로그인한 사용자의 GitHub 아이디와 등록된 이메일 목록
async function fetchViewerIdentity(client) {
  const [userRes, emailsRes] = await Promise.all([
    client.get('/user'),
    client.get('/user/emails').catch(() => ({ data: [] })),
  ]);
  const emails = new Set(
    [userRes.data.email, ...(Array.isArray(emailsRes.data) ? emailsRes.data.map((e) => e.email) : [])]
      .filter(Boolean)
      .map((e) => e.toLowerCase())
  );
  return { login: userRes.data.login, emails };
}

// 특정 레포지토리의 커밋 이력 추출 (로그인한 사용자 본인의 커밋 위주)
export async function fetchRepositoryDetails(token, owner, repo) {
  const client = createGitHubClient(token);

  const [repoRes, langRes, viewer, { commits: rawCommits, truncated }] = await Promise.all([
    client.get(`/repos/${owner}/${repo}`),
    client.get(`/repos/${owner}/${repo}/languages`),
    fetchViewerIdentity(client),
    fetchAllCommits(client, owner, repo),
  ]);

  // GitHub 계정에 연결된 커밋은 아이디로, 연결되지 않은 커밋은 이메일로 본인 여부를 판단한다
  const isMine = (c) =>
    c.author?.login === viewer.login ||
    viewer.emails.has((c.commit.author?.email || '').toLowerCase());

  const toSummary = (c) => ({
    sha: c.sha.slice(0, 7),
    message: c.commit.message,
    author: c.commit.author?.name || c.author?.login || 'unknown',
    date: c.commit.author?.date || '',
  });

  const myCommits = rawCommits.filter(isMine);
  // 본인 커밋을 찾지 못하면(다른 사람 레포 등) 전체 커밋을 분석한다
  const onlyMine = myCommits.length > 0;
  const analyzedCommits = (onlyMine ? myCommits : rawCommits).map(toSummary);

  return {
    name: repoRes.data.name,
    description: repoRes.data.description,
    defaultBranch: repoRes.data.default_branch,
    languages: langRes.data,
    viewerLogin: viewer.login,
    totalCommitCount: rawCommits.length,
    myCommitCount: myCommits.length,
    onlyMine,
    truncated,
    commitCount: analyzedCommits.length,
    commits: analyzedCommits,
  };
}
