# Gitfolio Frontend

GitHub 레포지토리를 AI로 분석해 포트폴리오 보고서를 자동 생성하는 React 웹 애플리케이션입니다.

---

## 기술 스택

| 항목 | 내용 |
|------|------|
| Framework | React 18 |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| 상태 관리 | React useState / useEffect (로컬 상태) |
| 데이터 저장 | localStorage (히스토리, 프로필, 토큰) |
| 배포 | Netlify (`_redirects` SPA 설정) |

---

## 프로젝트 구조

```
Frontend/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── public/
│   └── _redirects             # Netlify SPA 라우팅 설정
└── src/
    ├── main.jsx               # React 앱 진입점
    ├── App.jsx                # 루트 컴포넌트 (전역 상태, 탭 라우팅)
    ├── index.css              # 전역 스타일
    ├── components/
    │   ├── TopBar.jsx         # 상단 네비게이션 바
    │   ├── Modal.jsx          # 공통 알림 모달
    │   ├── Profile.jsx        # 사용자 프로필 카드
    │   └── RevealSection.jsx  # 스크롤 애니메이션 섹션
    ├── pages/
    │   ├── Login.jsx          # GitHub OAuth 로그인 화면
    │   ├── Home.jsx           # 서비스 소개 랜딩 페이지
    │   ├── Analyze.jsx        # 레포지토리 선택 및 분석 설정
    │   ├── Result.jsx         # 분석 결과 보고서 뷰
    │   ├── History.jsx        # 분석 히스토리 목록
    │   ├── MyPage.jsx         # 사용자 프로필 편집 및 계정 관리
    │   └── Market.jsx         # 유료 기능 마켓플레이스 (준비 중)
    ├── utils/
    │   ├── api.js             # 백엔드 API 통신 함수
    │   └── downloadHelper.js  # CSV / SVG / PDF 다운로드 유틸
    └── data/
        └── mockData.js        # 개발용 목 데이터
```

---

## 페이지 및 기능

### Login
- GitHub OAuth 버튼 클릭 시 백엔드 `/api/auth/github`로 리다이렉트
- OAuth 완료 후 URL 쿼리(`?token=...`)에서 Access Token 추출 및 localStorage 저장
- 이후 방문 시 저장된 토큰으로 자동 로그인

### Home
- 서비스 소개 랜딩 페이지
- "분석 시작" 버튼으로 Analyze 탭 진입

### Analyze
- 연동된 GitHub 레포지토리 목록을 그리드로 표시
- 이름 / 언어 검색 및 최신순 / 과거순 정렬 지원
- 출력 포맷 선택: 표(Table), 이미지 카드, 요약 텍스트 (무료) / PDF, AI 맞춤 (유료 준비 중)
- 선택 옵션: 강조 파트, 기업 특성, 추구하는 방향 (선택 입력)
- 분석 중 진행 상태를 단계별 텍스트 + 프로그레스 바 오버레이로 표시

### Result
- AI가 생성한 보고서를 포맷에 따라 렌더링
  - **표**: 모듈별 역할·기여도 테이블
  - **이미지 카드**: 언어/영역별 비중 차트 카드
  - **요약 텍스트**: 이력서용 서술형 요약 + 역할 목록
- 다운로드 메뉴: CSV, SVG, PDF(브라우저 인쇄) 지원
- 분석 히스토리에 자동 저장

### History
- 과거 분석 보고서 목록 표시
- 개별 보고서 열람 및 삭제 가능
- 데이터는 `localStorage`에 사용자 ID 단위로 저장

### MyPage
- 이름, 자기소개(bio) 편집 후 localStorage에 반영
- 계정 탈퇴 처리 (30일 유예 기간 안내)

### Market
- 유료 기능 소개 페이지 (PDF 보고서, AI 맞춤 보고서) — 현재 준비 중

---

## 전역 상태 관리 (App.jsx)

`App.jsx`가 단일 진입점으로 모든 전역 상태를 관리합니다.

| 상태 | 타입 | 설명 |
|------|------|------|
| `user` | Object / null | 로그인된 사용자 정보 |
| `githubToken` | String / null | GitHub Access Token |
| `activeTab` | String | 현재 활성 탭 (`home`, `analyze`, `result`, `history`, `mypage`, `market`) |
| `history` | Array | 분석 보고서 히스토리 |
| `latestReport` | Object / null | 가장 최근 또는 선택된 보고서 |
| `darkMode` | Boolean | 다크모드 여부 |
| `modal` | Object / null | 공통 모달 메시지 |

---

## API 통신 (utils/api.js)

백엔드와의 통신은 `fetch` 기반으로 구현되어 있으며, 환경변수 `VITE_API_URL`로 엔드포인트를 설정합니다.

| 함수 | 설명 |
|------|------|
| `fetchMe(token)` | 토큰으로 현재 사용자 정보 조회 |
| `fetchRepositories(token)` | 레포지토리 목록 조회 |
| `analyzeRepository(token, params)` | 레포지토리 분석 요청 |

---

## 환경변수 설정

```
VITE_API_URL=http://localhost:4000/api
```

프로덕션 배포 시 Netlify 환경변수에 백엔드 URL을 설정하세요.

---

## 실행 방법

```bash
# 의존성 설치
npm install

# 개발 서버
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

개발 서버는 기본적으로 `http://localhost:5173`에서 실행됩니다.
