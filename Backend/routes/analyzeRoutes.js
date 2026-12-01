import express from 'express';
import { requireGitHubToken } from '../Login/authMiddleware.js';
import { fetchRepositoryDetails } from '../services/githubService.js';
import { generatePortfolioReport } from '../services/aiSummaryService.js';

const router = express.Router();

router.post('/', requireGitHubToken, async (req, res) => {
  const { owner, repo, format, customFocus, companyTrait, targetDirection } = req.body;

  if (!owner || !repo) {
    return res.status(400).json({ message: '분석할 소유자(owner)와 저장소(repo) 이름이 필요합니다.' });
  }

  try {
    const details = await fetchRepositoryDetails(req.githubToken, owner, repo);
    const report = await generatePortfolioReport(details, format, customFocus, companyTrait, targetDirection);
    res.json({ report });
  } catch (error) {
    console.error('Analyze Repo Error:', error.message);
    res.status(500).json({ message: '레포지토리 분석 중 오류가 발생했습니다.' });
  }
});

export default router;
