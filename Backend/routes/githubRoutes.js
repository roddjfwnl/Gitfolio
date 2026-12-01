import express from 'express';
import { requireGitHubToken } from '../Login/authMiddleware.js';
import { fetchUserRepositories } from '../services/githubService.js';

const router = express.Router();

router.get('/repos', requireGitHubToken, async (req, res) => {
  try {
    const repos = await fetchUserRepositories(req.githubToken);
    res.json({ repositories: repos });
  } catch (error) {
    console.error('Fetch Repos Error:', error.message);
    res.status(500).json({ message: 'GitHub 레포지토리 목록 조회에 실패했습니다.' });
  }
});

export default router;
