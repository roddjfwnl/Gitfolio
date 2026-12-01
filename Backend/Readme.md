# Gitfolio Backend

GitHub OAuth 인증과 AI 기반 포트폴리오 분석을 제공하는 Express.js 서버입니다.

---

## 기술 스택

| 항목 | 내용 |
|------|------|
| Runtime | Node.js (ES Module) |
| Framework | Express.js |
| AI | Anthropic Claude API (`claude-opus-4-7`) |
| HTTP Client | Axios |
| 환경변수 | dotenv |

---

## 프로젝트 구조

```
Backend/
├── server.js                  # 서버 진입점, 미들웨어 및 라우트 등록
├── .env.example               # 환경변수 템플릿
├── Login/
│   ├── githubOAuth.js         # GitHub OAuth 흐름 처리
│   └── authMiddleware.js      # Bearer 토큰 검증 미들웨어
├── routes/
│   ├── githubRoutes.js        # 레포지토리 목록 조회 라우트
│   └── analyzeRoutes.js       # 레포지토리 분석 라우트
└── services/
    ├── githubService.js       # GitHub REST API 호출 로직
    └── aiSummaryService.js    # Claude AI 포트폴리오 보고서 생성
```

---

## API 엔드포인트

### 인증

| Method | Path | 설명 |
|--------|------|------|
| `GET` | `/api/auth/github` | GitHub OAuth 인가 페이지로 리다이렉트 |
| `GET` | `/api/auth/github/callback` | OAuth 콜백 처리 → Access Token 발급 후 프론트엔드로 리다이렉트 |
| `GET` | `/api/auth/me` | Bearer 토큰으로 현재 사용자 정보 조회 |

### GitHub

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| `GET` | `/api/github/repos` | 필요 | 로그인된 사용자의 레포지토리 목록 (최대 30개, 최신순) |

### 분석

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| `POST` | `/api/analyze` | 필요 | 레포지토리 커밋 이력 분석 후 포트폴리오 보고서 생성 |

#### `POST /api/analyze` 요청 바디

```json
{
  "owner": "github-username",
  "repo": "repository-name",
  "format": "표 | 이미지 카드 | 요약 텍스트",
  "customFocus": "강조할 파트 (선택)",
  "companyTrait": "지원 기업 특성 (선택)",
  "targetDirection": "보고서 작성 방향 (선택)"
}
```

#### `POST /api/analyze` 응답

```json
{
  "report": {
    "id": 1700000000000,
    "repoName": "my-project",
    "format": "표",
    "date": "24.01.15",
    "techStack": ["TypeScript", "JavaScript"],
    "contributionRate": "78%",
    "commitCount": 30,
    "summary": "핵심 성과 요약 텍스트",
    "tableRows": [
      { "module": "인증 시스템", "role": "JWT 기반 로그인 구현", "contribution": "90%" }
    ],
    "chartData": [
      { "label": "TypeScript", "value": 70, "color": "#171717" }
    ]
  }
}
```

---

## 핵심 로직

### GitHub OAuth 흐름

1. 프론트엔드에서 `/api/auth/github` 호출
2. 서버가 GitHub 인가 URL로 리다이렉트 (scope: `repo, read:user, user:email`)
3. 사용자가 GitHub에서 승인 → 임시 `code` 발급
4. 서버가 `/api/auth/github/callback`에서 `code`를 Access Token으로 교환
5. 프론트엔드 URL에 `?token=...` 쿼리로 전달

### AI 보고서 생성 흐름

1. `fetchRepositoryDetails`로 GitHub API에서 커밋 이력(최대 30개), 언어 비중, 레포 정보 수집
2. 민감 정보(API 키, 토큰 등) 자동 마스킹 처리
3. 선택한 포맷(`표` / `이미지 카드` / `요약 텍스트`)에 따라 프롬프트 및 JSON 스키마 구성
4. Claude `claude-opus-4-7` 모델에 분석 요청
5. 응답을 파싱하여 차트 색상 팔레트 적용 후 반환

### 인증 미들웨어

모든 보호된 라우트에서 `requireGitHubToken` 미들웨어가 `Authorization: Bearer <token>` 헤더를 검증하고, 토큰을 `req.githubToken`에 주입합니다.

---

## 환경변수 설정

`.env.example`을 복사해 `.env`를 생성하세요.

```
PORT=4000
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
ANTHROPIC_API_KEY=your_anthropic_api_key
FRONTEND_URL=http://localhost:5173
```

---

## 실행 방법

```bash
# 의존성 설치
npm install

# 개발 서버 (파일 변경 감지 자동 재시작)
npm run dev

# 프로덕션 서버
npm start
```

서버는 기본적으로 `http://localhost:4000`에서 실행됩니다.
