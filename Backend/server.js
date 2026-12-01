import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import githubOAuthRouter from './Login/githubOAuth.js';
import githubRoutes from './routes/githubRoutes.js';
import analyzeRoutes from './routes/analyzeRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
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
