# Gitfolio

> GitHub 레포지토리를 분석해 **이력서에 바로 쓸 수 있는 포트폴리오 자료**를 자동으로 만들어 주는 웹 서비스

<br>

## 📌 목차

1. [프로젝트 소개](#-프로젝트-소개)
2. [개발 목적과 가치](#-개발-목적과-가치)
3. [주요 기능](#-주요-기능)
4. [시스템 구조도](#-시스템-구조도)
5. [기술 스택](#-기술-스택)
6. [폴더 구조](#-폴더-구조)
7. [환경 변수 설정](#-환경-변수-설정)
8. [로컬 실행 방법](#-로컬-실행-방법)
9. [향후 발전 방향](#-향후-발전-방향)

<br>

## 📖 프로젝트 소개

| 항목 | 내용 |
| --- | --- |
| 서비스명 | **Gitfolio** (GitHub + Portfolio) |
| 한 줄 소개 | GitHub 기반 개발자 포트폴리오 자동 생성기 |
| 개발 기간 | 총 4주 |
| 팀 구성 | 2인 (4학년 1명 · 2학년 1명) |
| 주요 타겟 | 포트폴리오 작성이 급한 취업준비생, 대학생 |

<br>

## 🎯 개발 목적과 가치

### Pain Point
IT 취업 시장에서 GitHub 저장소 관리는 개발 역량을 증명하는 필수 요소입니다.  
하지만 프로젝트가 끝난 뒤 **과거 커밋 히스토리를 역추적하며 본인의 기여도와 수정 내역을 정리하는 일**은 매우 번거롭습니다.

### Solution
사용자가 포트폴리오에 넣고 싶은 레포지토리를 **선택하기만 하면**,  
GitHub API와 Claude AI가 소스코드 구조와 커밋 내역을 분석해 **이력서에 즉시 활용 가능한 요약본과 기여도 통계**를 자동으로 생성합니다.

### Value
- ⏱️ 포트폴리오 정리에 드는 시간 절감
- 📝 커밋 문맥을 반영한 질 높은 프로젝트 설명 제공
- 📋 CSV / PDF / SVG 내보내기 및 Markdown 복사로 이력서·노션에 바로 활용

<br>

## ✨ 주요 기능

| 기능 | 설명 |
| --- | --- |
| 🔐 GitHub 로그인 | GitHub OAuth 2.0으로 인증, Access Token 발급 및 계정 전환 지원 |
| 📂 레포지토리 선택 | Public / Private 레포 목록 조회, 최신순 · 과거순 정렬 |
| 🤖 AI 분석 (PDF 보고서) | 커밋·코드 구조 기반 전문 디자인 PDF 형식 포트폴리오 자동 생성 |
| 🤖 AI 분석 (AI 맞춤) | 직무·기업 특성·목표 직무를 입력하면 그에 맞춘 커스터마이징 보고서 생성 |
| 📊 결과 시각화 | 기술 스택, 기여도, 커밋 수, 프로젝트 요약을 카드 형태로 출력 |
| 💾 다운로드 / 복사 | CSV · PDF · SVG 내보내기, Markdown 클립보드 복사 |
| 📁 분석 내역 | 과거 분석 보고서 목록 보기, 열람, 삭제, 전체 CSV/JSON 내보내기 |
| 👤 마이페이지 | 프로필 편집(이름·자기소개), 결제 카드 등록/삭제, 내역 통계, 회원 탈퇴 |
| 🛒 마켓 | 횟수차감권(PDF·AI·세트) 및 기간권 구매, 등록 카드 / 일반 결제 선택 |
| 🌙 다크 모드 | 라이트 / 다크 테마 전환 |

<br>

## 🗺 시스템 구조도

### 1. 서비스 흐름

```mermaid
flowchart TD
    A([👤 사용자 웹 접속]) --> B[GitHub OAuth 로그인\nAccess Token 획득]
    B --> C[레포지토리 목록 조회\nPublic / Private]
    C --> D[분석할 레포지토리 선택]
    D --> E{분석 형식 선택}
    E -- PDF 보고서 --> F1[커밋·코드 구조 수집\nGitHub API]
    E -- AI 맞춤 보고서 --> F2[직무·기업 맞춤 옵션 입력\n커밋·코드 구조 수집]
    F1 --> G[Claude AI 요약 생성\nAnthropic API]
    F2 --> G
    G --> H[결과 카드 출력\n기술스택·기여도·요약]
    H --> I([📋 CSV / PDF / SVG 내보내기\nMarkdown 복사])
    H --> J([📁 분석 내역 저장\nlocalStorage])

    F1 -. 빈 레포 / 커밋 없음 .-> X[예외 안내 메시지]
```

### 2. 시스템 아키텍처

```mermaid
flowchart LR
    subgraph Client["🖥️ Frontend (React · Vite · Tailwind CSS)"]
        UI[Login · Home · Analyze · Result\nHistory · MyPage · Market]
        LS[(localStorage\n토큰 · 내역 · 티켓 · 카드)]
    end

    subgraph Server["⚙️ Backend (Express.js · Node.js)"]
        AUTH[OAuth 라우트\n토큰 교환 · grant 폐기]
        MW[Auth Middleware\nBearer 토큰 검증]
        GH_SVC[GitHub Service\n레포 · 커밋 · Diff 수집]
        AI_SVC[AI Summary Service\n프롬프트 생성 · 파싱]
    end

    subgraph External["🌐 External API"]
        GH_OAUTH[GitHub OAuth]
        GH_API[GitHub REST API]
        CLAUDE[Anthropic Claude API]
    end

    UI -- OAuth 시작 --> GH_OAUTH
    GH_OAUTH -- 인가 코드 --> AUTH
    AUTH -- Access Token\n?token= redirect --> UI
    UI -- 로그아웃 → grant 폐기 --> AUTH
    UI -- 레포 조회 --> MW --> GH_SVC --> GH_API
    UI -- 분석 요청 --> MW --> AI_SVC
    GH_SVC -- 레포 상세 --> AI_SVC --> CLAUDE
    CLAUDE -- 요약 결과 --> UI

    UI <--> LS
```

> Client Secret과 Anthropic API Key는 브라우저에 노출되지 않도록 반드시 Backend에서만 처리합니다.

### 3. 인증 시퀀스

```mermaid
sequenceDiagram
    actor U as 사용자
    participant F as Frontend
    participant B as Backend
    participant G as GitHub

    U->>F: GitHub로 로그인 클릭
    F->>B: GET /api/auth/github
    B->>G: redirect → /login/oauth/authorize
    G-->>U: 인가 화면 (Authorize Gitfolio)
    U->>G: 승인
    G->>B: GET /api/auth/github/callback?code=...
    B->>G: code → Access Token 교환
    B-->>F: redirect → /?token=ACCESS_TOKEN
    F->>F: localStorage에 토큰 저장

    U->>F: 로그아웃 클릭
    F->>B: POST /api/auth/logout (Bearer token)
    B->>G: DELETE /applications/{id}/grant (grant 폐기)
    F->>F: localStorage 초기화
```

### 4. 분석 요청 시퀀스

```mermaid
sequenceDiagram
    actor U as 사용자
    participant F as Frontend
    participant B as Backend
    participant G as GitHub REST API
    participant C as Claude API

    F->>B: GET /api/github/repos
    B->>G: GET /user/repos
    G-->>B: 레포지토리 목록
    B-->>F: repositories[]

    U->>F: 레포 선택 + 형식 설정 + 분석하기
    F->>B: POST /api/analyze { owner, repo, format, ... }
    B->>G: 커밋 목록 · 파일 트리 · 언어 통계 조회
    G-->>B: 레포 상세 데이터
    B->>C: 프롬프트 전송 (커밋·코드·형식)
    C-->>B: 포트폴리오 JSON 요약
    B-->>F: { report }
    F-->>U: 결과 카드 출력
```

<br>

## 🛠 기술 스택

| 구분 | 기술 |
| --- | --- |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3 |
| **Backend** | Node.js, Express 4 |
| **인증** | GitHub OAuth 2.0 (Authorization Code Flow) |
| **AI** | Anthropic Claude API (`@anthropic-ai/sdk`) |
| **GitHub 연동** | GitHub REST API v3 |
| **HTTP 클라이언트** | Axios (Backend), Fetch API (Frontend) |
| **데이터 저장** | localStorage (토큰 · 분석 내역 · 티켓 · 카드) |
| **결제 UI** | TossPayments 연동 모의 UI |
| **배포** | Netlify (Frontend), 별도 서버 (Backend) |
| **협업** | Git, GitHub |

<br>

## 📁 폴더 구조

```
Gitfolio/
├── Frontend/
│   ├── public/
│   │   └── _redirects              # Netlify SPA 라우팅 처리
│   ├── src/
│   │   ├── App.jsx                 # 루트 컴포넌트 (전역 상태 · 라우팅)
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── pages/
│   │   │   ├── Login.jsx           # GitHub OAuth 로그인 · 계정 전환
│   │   │   ├── Home.jsx            # 서비스 소개 랜딩 페이지
│   │   │   ├── Analyze.jsx         # 레포 선택 · 분석 옵션 · 실행
│   │   │   ├── Result.jsx          # 분석 결과 · 다운로드 · 복사
│   │   │   ├── History.jsx         # 과거 분석 내역 목록
│   │   │   ├── MyPage.jsx          # 프로필 · 카드 관리 · 통계 · 탈퇴
│   │   │   └── Market.jsx          # 이용권 구매 (횟수차감권 · 기간권)
│   │   ├── components/
│   │   │   ├── TopBar.jsx          # 상단 고정 네비게이션 · 이용권 현황
│   │   │   ├── Footer.jsx
│   │   │   ├── Modal.jsx           # 공통 알림 모달
│   │   │   ├── Profile.jsx         # 사용자 프로필 드롭다운
│   │   │   ├── RevealSection.jsx   # 스크롤 애니메이션 래퍼
│   │   │   └── TossPaymentModal.jsx# 일반 결제 모달 (카드 · 계좌이체)
│   │   ├── utils/
│   │   │   ├── api.js              # Backend API 호출 함수 모음
│   │   │   └── downloadHelper.js   # CSV · PDF · SVG 다운로드 유틸
│   │   └── data/
│   │       └── mockData.js         # 개발·데모용 목 데이터
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── Backend/
│   ├── server.js                   # Express 앱 진입점 · CORS · 라우트 등록
│   ├── Login/
│   │   ├── githubOAuth.js          # OAuth 인가 · 콜백 · grant 폐기
│   │   └── authMiddleware.js       # Bearer 토큰 검증 미들웨어
│   ├── routes/
│   │   ├── githubRoutes.js         # GET /api/github/repos
│   │   └── analyzeRoutes.js        # POST /api/analyze
│   ├── services/
│   │   ├── githubService.js        # GitHub REST API 호출 로직
│   │   └── aiSummaryService.js     # Claude 프롬프트 생성 · 응답 파싱
│   ├── .env.example
│   └── package.json
│
├── Gitfolio_logo.png
└── Readme.md
```

<br>

## ⚙️ 환경 변수 설정

`Backend/.env` 파일을 생성하고 아래 값을 설정하세요. (`.env.example` 참고)

```env
PORT=4000
FRONTEND_URL=http://localhost:5173

# GitHub OAuth App 에서 발급
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret

# Anthropic Console 에서 발급
ANTHROPIC_API_KEY=your_anthropic_api_key
```

> GitHub OAuth App 설정 시 **Authorization callback URL**을  
> `http://localhost:4000/api/auth/github/callback` 으로 등록하세요.

<br>

## 🚀 로컬 실행 방법

```bash
# 1. Backend 실행 (포트 4000)
cd Backend
npm install
npm run dev

# 2. Frontend 실행 (포트 5173) — 새 터미널에서
cd Frontend
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속 후 GitHub로 로그인하세요.

<br>

## 🆚 기존 서비스와의 차이점

| 비교 항목 | 기존 서비스 (GitHub Profile Stats 등) | **Gitfolio** |
| --- | --- | --- |
| 주요 타겟 | 모든 개발자, 프로필 꾸미기 | 포트폴리오 작성이 급한 취준생 · 대학생 |
| 분석 범위 | 계정 전체 정량 통계 (커밋 수, 언어 비율) | 사용자가 지정한 **특정 레포지토리** |
| 결과물 | 그래프 · 배지 형태 SVG | 이력서에 붙여넣을 수 있는 **문장형 텍스트 + 기여도 표** |
| AI 활용 | 없음 (단순 수치 계산) | 있음 (커밋 로그 문맥 파악 → 실제 기여 내용 요약) |
| 형식 맞춤 | 불가 | 직무 · 기업 특성 · 목표 방향 입력으로 **커스터마이징** |

<br>

## 🔮 향후 발전 방향

- **📄 README 자동 생성** — 선택한 레포에 README가 없으면 AI가 폴더 구조를 읽고 마크다운 README 초안 생성
- **🗄️ 서버 사이드 저장** — 현재 localStorage 기반 내역을 DB(PostgreSQL 등)에 영구 저장
- **📈 멀티 레포 비교 분석** — 여러 레포를 선택해 기여도 · 기술 스택 비교표 생성
- **💰 실제 결제 연동** — TossPayments 실결제 API 연동으로 이용권 시스템 완성
- **🔔 분석 완료 알림** — 긴 분석 완료 시 브라우저 Push Notification 발송
