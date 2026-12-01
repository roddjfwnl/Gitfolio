export const REPOSITORIES = [
  {
    id: 'repo-1',
    name: 'SafeParking',
    description: '불법 주정차 구역 탐지 및 주변 공영주차장 추천 모바일/백엔드 서비스',
    language: 'Spring Boot / React Native',
    stars: 14,
    commits: 86,
    updatedAt: '26.11.20',
  },
  {
    id: 'repo-2',
    name: 'Gitfolio',
    description: 'GitHub 레포지토리 기반 포트폴리오 자동 분석 및 보고서 생성 웹 애플리케이션',
    language: 'React / Node.js',
    stars: 21,
    commits: 64,
    updatedAt: '26.11.28',
  },
  {
    id: 'repo-3',
    name: 'Land-In',
    description: '위치 기반 공간 탐색 및 사용자 맞춤 큐레이션 모바일 앱',
    language: 'TypeScript / React Native',
    stars: 9,
    commits: 52,
    updatedAt: '26.11.05',
  },
  {
    id: 'repo-4',
    name: '공실이 (Gongsil-i)',
    description: '캠퍼스 및 지역 유휴 공간 실시간 조회·예약 웹 플랫폼',
    language: 'React / Tailwind CSS',
    stars: 12,
    commits: 47,
    updatedAt: '26.10.24',
  },
  {
    id: 'repo-5',
    name: '웨이퍼맵 (WaferMap)',
    description: '반도체 공정 데이터 시각화 및 비동기 API 처리 대시보드',
    language: 'Python / FastAPI',
    stars: 7,
    commits: 39,
    updatedAt: '26.10.11',
  },
  {
    id: 'repo-6',
    name: '쉼표랜드 (CommaLand)',
    description: '사용자 맞춤형 힐링 스팟 아카이빙 및 커뮤니티 웹 서비스',
    language: 'PHP / MySQL / HTML5',
    stars: 6,
    commits: 33,
    updatedAt: '26.09.28',
  },
];

export const INITIAL_HISTORY = [
  {
    id: 1016,
    repoName: 'SafeParking',
    format: '표',
    date: '26.11.28',
    techStack: ['Spring Boot', 'MySQL', 'React Native', 'Kakao Geocoding API'],
    contributionRate: '68%',
    commitCount: 86,
    summary:
      '공공데이터포털 API와 Kakao Geocoding API를 연동하여 주정차 금지 구역을 판별하고, 반경 내 최적 공영주차장 경로를 제공하는 핵심 백엔드 API 및 지도 UI를 주도적으로 구현했습니다.',
    tableRows: [
      { module: '주정차 단속구역 판별 API', role: '백엔드 설계 및 좌표 매칭 로직 구현', contribution: '100%' },
      { module: '카카오내비 길안내 연동', role: '모바일 딥링크 및 경로 안내 모듈 개발', contribution: '85%' },
      { module: '주차장 혼잡도 데이터 캐싱', role: 'MySQL 인덱스 최적화 및 응답 속도 42% 개선', contribution: '70%' },
    ],
    chartData: [
      { label: 'Backend API', value: 45, color: '#171717' },
      { label: 'Map & Geo', value: 35, color: '#525252' },
      { label: 'DB & Infra', value: 20, color: '#A3A3A3' },
    ],
  },
  {
    id: 1015,
    repoName: 'Gitfolio',
    format: '이미지 카드',
    date: '26.11.26',
    techStack: ['React', 'Tailwind CSS', 'Node.js', 'GitHub OAuth'],
    contributionRate: '82%',
    commitCount: 64,
    summary:
      'GitHub OAuth 인증부터 레포지토리 트리 파싱, AI 기반 성과 요약 및 보고서 내보내기(CSV/SVG/PDF)까지 전체 프론트엔드 아키텍처와 UX 흐름을 설계했습니다.',
    tableRows: [
      { module: 'GitHub OAuth 인증 모듈', role: '토큰 기반 세션 유지 및 권한 스코프 제어', contribution: '90%' },
      { module: 'A4 보고서 & 갤러리 UI', role: '반응형 다크모드 및 시각화 컴포넌트 구축', contribution: '100%' },
      { module: '커밋 Diff 요약 파이프라인', role: '프롬프트 엔지니어링 및 출력 포맷 정제', contribution: '75%' },
    ],
    chartData: [
      { label: 'Frontend UI', value: 55, color: '#171717' },
      { label: 'OAuth & API', value: 30, color: '#525252' },
      { label: 'AI Prompt', value: 15, color: '#A3A3A3' },
    ],
  },
  {
    id: 1014,
    repoName: 'Land-In',
    format: '요약 텍스트',
    date: '26.11.22',
    techStack: ['React Native', 'Expo', 'TypeScript', 'Context API'],
    contributionRate: '74%',
    commitCount: 52,
    summary:
      'TypeScript 기반의 엄격한 타입 시스템과 React Context API 전역 상태 관리를 도입하여 다중 필터링 및 북마크 동기화 성능을 안정화했습니다.',
    tableRows: [
      { module: '전역 상태 아키텍처', role: 'Context API 기반 사용자 북마크·필터 상태 설계', contribution: '80%' },
      { module: '탐색 피드 렌더링', role: 'FlatList 가상화 적용으로 스크롤 프레임 방어', contribution: '70%' },
    ],
    chartData: [
      { label: 'TypeScript', value: 60, color: '#171717' },
      { label: 'UI Layout', value: 25, color: '#525252' },
      { label: 'State Mgmt', value: 15, color: '#A3A3A3' },
    ],
  },
  {
    id: 1013,
    repoName: '공실이 (Gongsil-i)',
    format: '표',
    date: '26.11.18',
    techStack: ['React', 'Vite', 'JavaScript', 'Tailwind CSS', 'Figma'],
    contributionRate: '79%',
    commitCount: 47,
    summary:
      'Figma 디자인 시스템을 기반으로 컴포넌트 단위의 재사용 가능한 UI 라이브러리를 구축하고, 시간대별 공간 예약 충돌 방지 로직을 프론트엔드에 적용했습니다.',
    tableRows: [
      { module: '디자인 시스템 & 컴포넌트', role: 'Tailwind 기반 공통 모달·카드·폼 컴포넌트화', contribution: '95%' },
      { module: '실시간 예약 시간표 뷰', role: '타임슬롯 선택 및 중복 예약 차단 UI 구현', contribution: '75%' },
    ],
    chartData: [
      { label: 'React UI', value: 65, color: '#171717' },
      { label: 'Logic', value: 25, color: '#525252' },
      { label: 'Design', value: 10, color: '#A3A3A3' },
    ],
  },
  {
    id: 1012,
    repoName: '웨이퍼맵 (WaferMap)',
    format: '이미지 카드',
    date: '26.11.12',
    techStack: ['Python', 'FastAPI', 'httpx', 'AsyncIO'],
    contributionRate: '62%',
    commitCount: 39,
    summary:
      '대용량 웨이퍼 좌표 데이터를 비동기 파이프라인(FastAPI + httpx)으로 병렬 수집하고, 불량 패턴 클러스터링 결과를 시각화 엔드포인트로 제공했습니다.',
    tableRows: [
      { module: '비동기 데이터 수집기', role: 'httpx AsyncClient 기반 외부 장비 API 연동', contribution: '85%' },
      { module: '좌표 정규화 모듈', role: '결측치 필터링 및 JSON 직렬화 최적화', contribution: '60%' },
    ],
    chartData: [
      { label: 'FastAPI', value: 50, color: '#171717' },
      { label: 'AsyncIO', value: 30, color: '#525252' },
      { label: 'Testing', value: 20, color: '#A3A3A3' },
    ],
  },
  {
    id: 1011,
    repoName: '쉼표랜드 (CommaLand)',
    format: '요약 텍스트',
    date: '26.11.04',
    techStack: ['HTML5', 'CSS3', 'PHP', 'MySQL'],
    contributionRate: '88%',
    commitCount: 33,
    summary:
      '시맨틱 HTML5 마크업과 반응형 CSS3 그리드 레이아웃을 설계하고, PHP PDO 프리페어드 스테이트먼트를 적용해 SQL 인젝션을 방어하는 게시판·리뷰 기능을 구축했습니다.',
    tableRows: [
      { module: '반응형 웹 퍼블리싱', role: '모바일·데스크톱 대응 그리드 및 인터랙션 구현', contribution: '100%' },
      { module: '회원 인증 및 리뷰 CRUD', role: 'PHP 세션 관리 및 보안 쿼리 작성', contribution: '80%' },
    ],
    chartData: [
      { label: 'HTML/CSS', value: 50, color: '#171717' },
      { label: 'PHP', value: 35, color: '#525252' },
      { label: 'MySQL', value: 15, color: '#A3A3A3' },
    ],
  },
  {
    id: 1010,
    repoName: 'SafeParking',
    format: '이미지 카드',
    date: '26.10.29',
    techStack: ['Spring Boot', 'MySQL', 'Docker'],
    contributionRate: '65%',
    commitCount: 72,
    summary:
      'Docker Compose를 이용해 백엔드 애플리케이션과 MySQL 데이터베이스의 로컬·배포 환경을 컨테이너화하여 팀원 간 실행 환경 불일치 문제를 해결했습니다.',
    tableRows: [
      { module: '컨테이너 배포 환경', role: 'Dockerfile 및 docker-compose.yml 구성', contribution: '90%' },
    ],
    chartData: [
      { label: 'Docker', value: 50, color: '#171717' },
      { label: 'Spring', value: 50, color: '#737373' },
    ],
  },
  {
    id: 1009,
    repoName: 'Gitfolio',
    format: '표',
    date: '26.10.21',
    techStack: ['React', 'Tailwind CSS'],
    contributionRate: '80%',
    commitCount: 41,
    summary:
      '애플 디자인 가이드라인을 참고한 미니멀 화이트·다크그레이 컬러 시스템과 다크모드 테마 스위처 아키텍처를 설계했습니다.',
    tableRows: [
      { module: '테마 및 레이아웃 시스템', role: '다크모드 토큰 및 고정 상단 네비게이션 구현', contribution: '100%' },
    ],
    chartData: [
      { label: 'UI/UX', value: 75, color: '#171717' },
      { label: 'State', value: 25, color: '#737373' },
    ],
  },
  {
    id: 1008,
    repoName: 'Land-In',
    format: '표',
    date: '26.10.15',
    techStack: ['React Native', 'Expo', 'TypeScript'],
    contributionRate: '71%',
    commitCount: 44,
    summary:
      '사용자 위치 권한 요청 플로우 및 오프라인 캐시 폴백 처리를 구현하여 네트워크 불안정 상황에서도 기본 탐색 화면이 유지되도록 개선했습니다.',
    tableRows: [
      { module: '위치 권한 및 캐시 처리', role: 'Expo Location 연동 및 AsyncStorage 폴백', contribution: '85%' },
    ],
    chartData: [
      { label: 'Mobile', value: 70, color: '#171717' },
      { label: 'Storage', value: 30, color: '#737373' },
    ],
  },
  {
    id: 1007,
    repoName: '공실이 (Gongsil-i)',
    format: '요약 텍스트',
    date: '26.10.08',
    techStack: ['React', 'JavaScript', 'Tailwind CSS'],
    contributionRate: '76%',
    commitCount: 38,
    summary:
      '검색어 디바운싱(Debouncing)과 다중 조건 필터링을 적용해 강의실 및 스터디룸 조회 시 불필요한 리렌더링을 줄였습니다.',
    tableRows: [
      { module: '검색 성능 최적화', role: '커스텀 디바운스 훅 및 메모이제이션 적용', contribution: '90%' },
    ],
    chartData: [
      { label: 'Optimization', value: 60, color: '#171717' },
      { label: 'UI', value: 40, color: '#737373' },
    ],
  },
  {
    id: 1006,
    repoName: '웨이퍼맵 (WaferMap)',
    format: '표',
    date: '26.09.30',
    techStack: ['Python', 'FastAPI'],
    contributionRate: '60%',
    commitCount: 29,
    summary:
      'Pydantic 스키마 검증을 통해 외부 API 응답의 타입 안정성을 확보하고, 예외 발생 시 표준화된 에러 코드 반환 미들웨어를 작성했습니다.',
    tableRows: [
      { module: '스키마 및 예외 미들웨어', role: 'Pydantic 모델 정의 및 글로벌 핸들러 구현', contribution: '80%' },
    ],
    chartData: [
      { label: 'Validation', value: 65, color: '#171717' },
      { label: 'Middleware', value: 35, color: '#737373' },
    ],
  },
  {
    id: 1005,
    repoName: '쉼표랜드 (CommaLand)',
    format: '이미지 카드',
    date: '26.09.22',
    techStack: ['HTML5', 'CSS3', 'JavaScript'],
    contributionRate: '90%',
    commitCount: 27,
    summary:
      '바닐라 JavaScript만으로 이미지 슬라이더와 카테고리 탭 필터를 구현하여 외부 라이브러리 의존성을 최소화했습니다.',
    tableRows: [
      { module: '인터랙티브 갤러리', role: 'DOM 이벤트 위임 기반 슬라이더 및 필터 구현', contribution: '95%' },
    ],
    chartData: [
      { label: 'JavaScript', value: 55, color: '#171717' },
      { label: 'CSS3', value: 45, color: '#737373' },
    ],
  },
  {
    id: 1004,
    repoName: 'SafeParking',
    format: '요약 텍스트',
    date: '26.09.14',
    techStack: ['Spring Boot', 'Kakao Geocoding API'],
    contributionRate: '66%',
    commitCount: 55,
    summary:
      '도로명·지번 주소를 위경도 좌표로 일괄 변환하는 배치 유틸리티를 개발하여 초기 공공데이터 적재 시간을 단축했습니다.',
    tableRows: [
      { module: '지오코딩 배치 유틸리티', role: 'API 호출 속도 제어 및 좌표 변환 파이프라인', contribution: '90%' },
    ],
    chartData: [
      { label: 'Batch', value: 60, color: '#171717' },
      { label: 'API', value: 40, color: '#737373' },
    ],
  },
  {
    id: 1003,
    repoName: 'Land-In',
    format: '이미지 카드',
    date: '26.09.05',
    techStack: ['React Native', 'Expo'],
    contributionRate: '72%',
    commitCount: 31,
    summary:
      '하단 탭 내비게이션과 제스처 기반 바텀 시트 UI를 구현하여 한 손 조작이 편리한 모바일 사용자 경험을 완성했습니다.',
    tableRows: [
      { module: '모바일 제스처 UI', role: '바텀 시트 및 스택 내비게이션 구조 설계', contribution: '85%' },
    ],
    chartData: [
      { label: 'Navigation', value: 50, color: '#171717' },
      { label: 'Gesture UI', value: 50, color: '#737373' },
    ],
  },
  {
    id: 1002,
    repoName: '공실이 (Gongsil-i)',
    format: '이미지 카드',
    date: '26.08.25',
    techStack: ['React', 'Figma', 'Tailwind CSS'],
    contributionRate: '81%',
    commitCount: 24,
    summary:
      '사용자 인터뷰를 통해 도출한 핵심 페인 포인트를 바탕으로 메인 대시보드 와이어프레임과 인터랙티브 프로토타입을 제작했습니다.',
    tableRows: [
      { module: 'UX 리서치 및 프로토타이핑', role: '사용자 여정 지도 작성 및 Figma 시안 제작', contribution: '90%' },
    ],
    chartData: [
      { label: 'UX Design', value: 70, color: '#171717' },
      { label: 'Prototype', value: 30, color: '#737373' },
    ],
  },
  {
    id: 1001,
    repoName: '쉼표랜드 (CommaLand)',
    format: '표',
    date: '26.08.15',
    techStack: ['MySQL', 'PHP'],
    contributionRate: '85%',
    commitCount: 19,
    summary:
      '회원, 장소, 리뷰, 북마크 테이블 간의 정규화(3NF) ERD를 설계하고 외래 키 제약조건을 적용해 데이터 무결성을 보장했습니다.',
    tableRows: [
      { module: '관계형 데이터베이스 설계', role: 'ERD 모델링 및 정규화 스키마 구축', contribution: '100%' },
    ],
    chartData: [
      { label: 'DB Schema', value: 80, color: '#171717' },
      { label: 'Query', value: 20, color: '#737373' },
    ],
  },
];
