# 🌐 포트폴리오 웹사이트

웹 개발 기초 학습 과제로, 순수 HTML, CSS, JavaScript만으로 만든 반응형 포트폴리오 웹사이트입니다.

## 🔗 배포 URL
 
> `https://s-yeyeong.github.io/web-core/`
> `https://s-yeyeong.github.io/web-portfolio/#projects`

## 📸 스크린샷

* 데스크톱
  <img width="1917" height="952" alt="image" src="https://github.com/user-attachments/assets/da897b71-2522-40f3-8d03-b2e8a9912d15" />

* 모바일
  <img width="1693" height="963" alt="image" src="https://github.com/user-attachments/assets/260932a7-ff80-4f66-973c-fe1f7c7d8c69" />

* 다크모드
  <img width="1887" height="957" alt="image" src="https://github.com/user-attachments/assets/f87d1860-08f0-40db-8030-359617439cb7" />


## 🛠 사용 기술

| 구분 | 기술 |
|------|------|
| 마크업 | HTML5 (시맨틱 태그) |
| 스타일링 | CSS3 (Flexbox, Grid, CSS 변수, 반응형) |
| 스크립트 | JavaScript (ES6+, Fetch API, Intersection Observer) |
| 아이콘 | Font Awesome 6 |
| 폰트 | Google Fonts (Inter) |
| API | GitHub REST API |
| 배포 | GitHub Pages |

## 📁 폴더 구조

```
web-core/
├── index.html          # 메인 페이지
├── css/
│   └── style.css       # 전체 스타일시트
├── js/
│   └── main.js         # 전체 JavaScript
├── images/
│   └── profile.png     # 프로필 이미지
└── README.md           # 프로젝트 설명
```

## ✨ 주요 기능

### 반응형 디자인
- **모바일 퍼스트** 접근법
- 브레이크포인트: 768px (태블릿), 1024px (데스크톱)
- 모바일: 햄버거 메뉴, 1컬럼 레이아웃
- 태블릿: 2컬럼 그리드
- 데스크톱: 3컬럼 그리드, 전체 네비게이션

### 인터랙션
| 기능 | 설명 | 기준값 |
|------|------|--------|
| 햄버거 메뉴 | 모바일에서 클릭 시 사이드 메뉴 토글 | 768px 미만에서 표시 |
| 부드러운 스크롤 | 네비게이션 클릭 시 해당 섹션으로 이동 | `scrollIntoView` |
| 스크롤 탑 버튼 | 일정 스크롤 이상에서 표시, 클릭 시 최상단 이동 | **300px** |
| 네비게이션 배경 | 일정 스크롤 이상에서 배경색 변경 | **60px** |
| 다크 모드 | 토글 클릭 시 테마 전환, localStorage에 저장 | - |
| 스크롤 애니메이션 | Intersection Observer로 요소 진입 시 페이드인 | **threshold: 0.2** |

### 폼 유효성 검사
- 이름: 빈 필드 검증
- 이메일: 형식 검증 (정규식)
- 메시지: 빈 필드 검증
- 실시간 에러 메시지 표시
- `event.preventDefault()`로 기본 동작 방지

### GitHub API 연동
- 엔드포인트: `https://api.github.com/users/s-yeyeong/repos`
- **로딩 상태**: 스피너 + "프로젝트를 불러오는 중..." 텍스트
- **성공 상태**: 카드 리스트 렌더링 (이름, 설명, 언어, ⭐, 🍴)
- **에러 상태**: "프로젝트를 불러올 수 없습니다" + 재시도 버튼
- **빈 상태**: "표시할 프로젝트가 없습니다"

> ⚠️ GitHub API는 인증 없이 시간당 60회 제한이 있습니다. 짧은 시간 내 반복 새로고침을 피해주세요.

## 🔄 상태 관리 패턴

"이벤트 → 상태 변경 → 화면 업데이트" 흐름:

1. **다크 모드**: 토글 클릭 → `themeState` 변경 → `data-theme` 속성 + CSS 변수 전환
2. **API 데이터**: 페이지 로드 → `projectsState` (loading/success/error/empty) → Projects 섹션 렌더링
3. **폼 검증**: 입력/제출 → `formState` 유효성 변경 → 에러 메시지 표시/숨김

## 🚀 로컬 실행

1. 저장소 클론
   ```bash
   git clone https://github.com/s-yeyeong/web-core.git
   ```
2. VS Code에서 폴더 열기
3. Live Server 확장 설치 후 `index.html` 우클릭 → "Open with Live Server"

## 📜 라이선스

© 2026 s-yeyeong. All Rights Reserved.
