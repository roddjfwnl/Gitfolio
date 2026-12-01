export function requireGitHubToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'GitHub 인증 토큰이 필요합니다.' });
  }

  req.githubToken = authHeader.split(' ')[1];
  next();
}
