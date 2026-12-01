import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import githubOAuthRouter from './Login/githubOAuth.js';
import githubRoutes from './routes/githubRoutes.js';
import analyzeRoutes from './routes/analyzeRoutes.js';

dotenv.config();

const app = express();
// Render 등 프록시 뒤에서 req.protocol이 https로 잡히도록 설정 (OAuth 콜백 주소 일치)
app.set('trust proxy', 1);
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: (origin, callback) => {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      if (!origin || origin === frontendUrl || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);
app.use(express.json());

// 라우트 연결
app.use('/api/auth', githubOAuthRouter);
app.use('/api/github', githubRoutes);
app.use('/api/analyze', analyzeRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Gitfolio Backend' });
});

app.listen(PORT, () => {
  console.log(`Gitfolio Backend Server running on http://localhost:${PORT}`);
});
