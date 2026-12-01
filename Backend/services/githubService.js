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

// 특정 레포지토리의 커밋 이력 및 디렉토리 구조 추출
export async function fetchRepositoryDetails(token, owner, repo) {
  const client = createGitHubClient(token);

  const [repoRes, commitsRes, langRes] = await Promise.all([
    client.get(`/repos/${owner}/${repo}`),
    client.get(`/repos/${owner}/${repo}/commits`, { params: { per_page: 30 } }),
    client.get(`/repos/${owner}/${repo}/languages`),
  ]);

  const commitMessages = commitsRes.data.map((c) => ({
    sha: c.sha.slice(0, 7),
    message: c.commit.message,
    author: c.commit.author.name,
    date: c.commit.author.date,
  }));

  return {
    name: repoRes.data.name,
    description: repoRes.data.description,
    defaultBranch: repoRes.data.default_branch,
    languages: langRes.data,
    commitCount: commitMessages.length,
    commits: commitMessages,
  };
}
