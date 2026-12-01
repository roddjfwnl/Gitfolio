import express from 'express';
import axios from 'axios';

const router = express.Router();

// 토큰으로 GitHub 유저 정보 조회
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: '토큰이 필요합니다.' });
  }
  const token = authHeader.split(' ')[1];

  try {
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
    };
    const [userRes, emailsRes] = await Promise.all([
      axios.get('https://api.github.com/user', { headers }),
      axios.get('https://api.github.com/user/emails', { headers }).catch(() => ({ data: [] })),
    ]);

    const primaryEmail =
      (Array.isArray(emailsRes.data) ? emailsRes.data.find((e) => e.primary)?.email : null) ||
      userRes.data.email ||
      '';

    res.json({
      id: String(userRes.data.id),
      name: userRes.data.name || userRes.data.login,
      githubId: userRes.data.login,
      email: primaryEmail,
      bio: userRes.data.bio || '',
      avatarUrl: userRes.data.avatar_url,
    });
  } catch (error) {
    console.error('Get Me Error:', error.message);
    res.status(401).json({ message: 'GitHub 토큰이 유효하지 않습니다.' });
  }
});

// 1. 프론트엔드에서 GitHub 로그인 버튼 클릭 시 GitHub 인가 페이지로 리다이렉트
router.get('/github', (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/github/callback`;
  const scope = 'repo,read:user,user:email';

  const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}`;

  res.redirect(githubAuthUrl);
});

// 로그아웃 시 GitHub OAuth grant 폐기 (다음 로그인 시 GitHub 인가 화면 재표시)
router.post('/logout', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.json({ success: true });

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  try {
    await axios.delete(`https://api.github.com/applications/${clientId}/grant`, {
      auth: { username: clientId, password: clientSecret },
      data: { access_token: token },
      headers: { Accept: 'application/vnd.github+json' },
    });
  } catch {
    // 이미 만료된 토큰이면 무시
  }

  res.json({ success: true });
});

// 2. GitHub 인가 완료 후 임시 code를 Access Token으로 교환
router.get('/github/callback', async (req, res) => {
  const { code } = req.query;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  if (!code) {
    return res.status(400).json({ message: 'GitHub 인가 코드가 누락되었습니다.' });
  }

  try {
    const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      {
        headers: { Accept: 'application/json' },
      }
    );

    const accessToken = tokenResponse.data.access_token;
    if (!accessToken) {
      return res.status(401).json({ message: 'Access Token 발급에 실패했습니다.' });
    }

    // 토큰을 쿼리 또는 HttpOnly 쿠키로 전달 후 프론트엔드로 복귀
    res.redirect(`${frontendUrl}?token=${accessToken}`);
  } catch (error) {
    console.error('GitHub OAuth Callback Error:', error.message);
    res.status(500).json({ message: 'GitHub OAuth 처리 중 서버 오류가 발생했습니다.' });
  }
});

export default router;
