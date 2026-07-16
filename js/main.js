/* ============================================
   Portfolio Website - JavaScript
   순수 JavaScript (ES6+)
   상태 관리 패턴: 이벤트 → 상태 변경 → DOM 업데이트
   ============================================ */

// ── Constants ──
const GITHUB_USERNAME = 's-yeyeong';
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos`;
const SCROLL_TOP_THRESHOLD = 300;     // 스크롤 탑 버튼 표시 기준 (px)
const NAV_SCROLL_THRESHOLD = 60;      // 네비게이션 배경 변경 기준 (px)
const OBSERVER_THRESHOLD = 0.2;       // Intersection Observer 임계값

// ── Language Colors (GitHub 스타일) ──
const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  Ruby: '#701516',
  Go: '#00ADD8',
  Rust: '#dea584',
  Swift: '#ffac45',
  Kotlin: '#A97BFF',
  PHP: '#4F5D95',
  Shell: '#89e051',
  Dart: '#00B4AB',
  Vue: '#41b883',
  null: '#8888A0'
};

// ============================================
// 1. DOM 요소 선택 (querySelector)
// ============================================
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const elements = {
  header: $('#header'),
  navMenu: $('#nav-menu'),
  hamburger: $('#hamburger'),
  navOverlay: $('#nav-overlay'),
  themeToggle: $('#theme-toggle'),
  scrollTopBtn: $('#scroll-top'),
  projectsContainer: $('#projects-container'),
  contactForm: $('#contact-form'),
  formSuccess: $('#form-success'),
  nameInput: $('#contact-name'),
  emailInput: $('#contact-email'),
  messageInput: $('#contact-message'),
  nameError: $('#name-error'),
  emailError: $('#email-error'),
  messageError: $('#message-error'),
};

// ============================================
// 2. 상태 관리
// ============================================

// 상태 1: 테마 (다크 모드)
let themeState = localStorage.getItem('theme') || 'light';

// 상태 2: 프로젝트 API 상태
let projectsState = {
  status: 'loading', // 'loading' | 'success' | 'error' | 'empty'
  data: [],
  error: null
};

// 상태 3: 폼 유효성 상태
let formState = {
  name: { value: '', valid: true, touched: false },
  email: { value: '', valid: true, touched: false },
  message: { value: '', valid: true, touched: false }
};

// ============================================
// 3. 다크 모드 (상태 → 렌더링 흐름 #1)
// ============================================

/**
 * 테마 상태를 변경하고 렌더링을 업데이트한다.
 * 흐름: 토글 클릭 이벤트 → themeState 변경 → DOM 업데이트 + localStorage 저장
 */
const applyTheme = (theme) => {
  themeState = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
};

const toggleTheme = () => {
  const newTheme = themeState === 'light' ? 'dark' : 'light';
  applyTheme(newTheme);
};

// 초기 테마 적용
applyTheme(themeState);

// ============================================
// 4. 햄버거 메뉴 토글
// ============================================

const toggleMobileMenu = () => {
  elements.hamburger.classList.toggle('active');
  elements.navMenu.classList.toggle('active');
  elements.navOverlay.classList.toggle('active');
  document.body.style.overflow = elements.navMenu.classList.contains('active') ? 'hidden' : '';
};

const closeMobileMenu = () => {
  elements.hamburger.classList.remove('active');
  elements.navMenu.classList.remove('active');
  elements.navOverlay.classList.remove('active');
  document.body.style.overflow = '';
};

// ============================================
// 5. 부드러운 스크롤 (네비게이션 앵커)
// ============================================

const handleNavClick = (e) => {
  const link = e.target.closest('.nav-link');
  if (!link) return;

  e.preventDefault();
  const targetId = link.getAttribute('href');
  const targetSection = $(targetId);

  if (targetSection) {
    targetSection.scrollIntoView({ behavior: 'smooth' });
  }

  // 모바일 메뉴 닫기
  closeMobileMenu();
};

// ============================================
// 6. 스크롤 이벤트 (탑 버튼 + 네비 스타일)
// ============================================

const handleScroll = () => {
  const scrollY = window.scrollY;

  // 스크롤 탑 버튼: 300px 이상에서 표시
  if (scrollY > SCROLL_TOP_THRESHOLD) {
    elements.scrollTopBtn.classList.add('visible');
  } else {
    elements.scrollTopBtn.classList.remove('visible');
  }

  // 네비게이션 배경: 60px 이상에서 변경
  if (scrollY > NAV_SCROLL_THRESHOLD) {
    elements.header.classList.add('scrolled');
  } else {
    elements.header.classList.remove('scrolled');
  }
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ============================================
// 7. 스크롤 애니메이션 (Intersection Observer)
// ============================================

const initScrollAnimations = () => {
  const animatedElements = $$('.animate-on-scroll');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in');
          observer.unobserve(entry.target); // 한 번만 애니메이션
        }
      });
    },
    { threshold: OBSERVER_THRESHOLD }
  );

  animatedElements.forEach((el) => observer.observe(el));
};

// ============================================
// 8. GitHub API 연동 (상태 → 렌더링 흐름 #2)
// ============================================

/**
 * GitHub 저장소 목록을 가져오고 상태에 따라 렌더링한다.
 * 흐름: 페이지 로드 이벤트 → projectsState 변경 → Projects 섹션 렌더링
 */
const fetchProjects = async () => {
  // 상태: loading
  projectsState = { status: 'loading', data: [], error: null };
  renderProjects();

  try {
    const response = await fetch(`${GITHUB_API_URL}?sort=updated&per_page=30`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const repos = await response.json();

    if (repos.length === 0) {
      // 상태: empty
      projectsState = { status: 'empty', data: [], error: null };
    } else {
      // 상태: success
      projectsState = { status: 'success', data: repos, error: null };
    }
  } catch (error) {
    // 상태: error
    projectsState = { status: 'error', data: [], error: error.message };
  }

  renderProjects();
};

/**
 * projectsState에 따라 Projects 섹션을 렌더링한다.
 */
const renderProjects = () => {
  const container = elements.projectsContainer;
  const { status, data, error } = projectsState;

  switch (status) {
    case 'loading':
      container.innerHTML = `
        <div class="projects-loading">
          <div class="loading-spinner"></div>
          <p>프로젝트를 불러오는 중...</p>
        </div>
      `;
      break;

    case 'error':
      container.innerHTML = `
        <div class="projects-error">
          <i class="fas fa-exclamation-triangle"></i>
          <p>프로젝트를 불러올 수 없습니다.</p>
          <p class="projects-error-detail">${error}</p>
          <button class="btn-retry" id="btn-retry">
            <i class="fas fa-redo"></i> 다시 시도
          </button>
        </div>
      `;
      // 재시도 버튼 이벤트 연결
      const retryBtn = $('#btn-retry');
      if (retryBtn) {
        retryBtn.addEventListener('click', fetchProjects);
      }
      break;

    case 'empty':
      container.innerHTML = `
        <div class="projects-empty">
          <i class="fas fa-folder-open"></i>
          <p>표시할 프로젝트가 없습니다.</p>
        </div>
      `;
      break;

    case 'success':
      // map으로 GitHub 데이터를 카드 HTML로 변환
      const cardsHTML = data
        .filter((repo) => !repo.fork) // fork된 저장소 제외
        .map((repo) => {
          // 구조분해 할당으로 값 추출
          const {
            name,
            description,
            html_url,
            homepage,
            language,
            stargazers_count,
            forks_count,
            updated_at
          } = repo;

          const languageColor = LANGUAGE_COLORS[language] || LANGUAGE_COLORS[null];
          const desc = description || '설명이 없습니다.';
          const updatedDate = new Date(updated_at).toLocaleDateString('ko-KR');

          return `
            <article class="project-card">
              <div class="project-card-header">
                <i class="fas fa-folder-open"></i>
                <div class="project-card-links">
                  <a href="${html_url}" target="_blank" rel="noopener noreferrer" aria-label="${name} GitHub 링크">
                    <i class="fab fa-github"></i>
                  </a>
                  ${homepage ? `
                    <a href="${homepage}" target="_blank" rel="noopener noreferrer" aria-label="${name} 데모 링크">
                      <i class="fas fa-external-link-alt"></i>
                    </a>
                  ` : ''}
                </div>
              </div>
              <h3>${name}</h3>
              <p>${desc}</p>
              <div class="project-card-footer">
                <div class="project-language">
                  ${language ? `
                    <span class="language-dot" style="background-color: ${languageColor};"></span>
                    <span>${language}</span>
                  ` : ''}
                </div>
                <div class="project-stats">
                  <span><i class="fas fa-star"></i> ${stargazers_count}</span>
                  <span><i class="fas fa-code-branch"></i> ${forks_count}</span>
                  <span><i class="fas fa-clock"></i> ${updatedDate}</span>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      container.innerHTML = `<div class="projects-grid">${cardsHTML}</div>`;
      break;
  }
};

// ============================================
// 9. 폼 유효성 검사 (상태 → 렌더링 흐름 #3)
// ============================================

/**
 * 폼 입력 유효성을 검사하고 에러 상태를 렌더링한다.
 * 흐름: input/submit 이벤트 → formState 변경 → 에러 메시지 표시/숨김
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateField = (fieldName) => {
  const field = formState[fieldName];

  switch (fieldName) {
    case 'name':
      field.valid = field.value.trim().length > 0;
      break;
    case 'email':
      field.valid = EMAIL_REGEX.test(field.value.trim());
      break;
    case 'message':
      field.valid = field.value.trim().length > 0;
      break;
  }

  return field.valid;
};

const renderFieldError = (fieldName) => {
  const field = formState[fieldName];
  const inputEl = elements[`${fieldName}Input`];
  const errorEl = elements[`${fieldName}Error`];

  if (!field.touched) return;

  if (field.valid) {
    inputEl.classList.remove('error');
    errorEl.classList.remove('visible');
  } else {
    inputEl.classList.add('error');
    errorEl.classList.add('visible');
  }
};

const handleInput = (fieldName) => (e) => {
  formState[fieldName].value = e.target.value;
  formState[fieldName].touched = true;
  validateField(fieldName);
  renderFieldError(fieldName);
};

const handleFormSubmit = (e) => {
  e.preventDefault();

  // 모든 필드를 touched로 변경
  const fieldNames = ['name', 'email', 'message'];

  // 현재 입력값 동기화
  formState.name.value = elements.nameInput.value;
  formState.email.value = elements.emailInput.value;
  formState.message.value = elements.messageInput.value;

  // 전체 검증
  fieldNames.forEach((field) => {
    formState[field].touched = true;
    validateField(field);
    renderFieldError(field);
  });

  // 모든 필드가 유효한지 확인
  const isFormValid = fieldNames.every((field) => formState[field].valid);

  if (isFormValid) {
    // 성공: 폼 숨기고 성공 메시지 표시
    elements.contactForm.style.display = 'none';
    elements.formSuccess.classList.add('visible');

    // 폼 상태 초기화
    formState = {
      name: { value: '', valid: true, touched: false },
      email: { value: '', valid: true, touched: false },
      message: { value: '', valid: true, touched: false }
    };
  }
};

// ============================================
// 10. 이벤트 리스너 등록 (addEventListener)
// ============================================

const initEventListeners = () => {
  // 다크 모드 토글 (click)
  elements.themeToggle.addEventListener('click', toggleTheme);

  // 햄버거 메뉴 (click)
  elements.hamburger.addEventListener('click', toggleMobileMenu);
  elements.navOverlay.addEventListener('click', closeMobileMenu);

  // 네비게이션 클릭 (click) - 부드러운 스크롤
  elements.navMenu.addEventListener('click', handleNavClick);

  // 스크롤 이벤트 (scroll) - 탑 버튼 + 네비 배경
  window.addEventListener('scroll', handleScroll);

  // 스크롤 탑 버튼 (click)
  elements.scrollTopBtn.addEventListener('click', scrollToTop);

  // 폼 입력 이벤트 (input)
  elements.nameInput.addEventListener('input', handleInput('name'));
  elements.emailInput.addEventListener('input', handleInput('email'));
  elements.messageInput.addEventListener('input', handleInput('message'));

  // 폼 제출 이벤트 (submit)
  elements.contactForm.addEventListener('submit', handleFormSubmit);
};

// ============================================
// 11. 초기화
// ============================================

const init = () => {
  initEventListeners();
  initScrollAnimations();
  fetchProjects();
  handleScroll(); // 초기 스크롤 위치 반영
};

// DOM 준비 후 실행 (defer이므로 DOMContentLoaded 불필요하지만 안전장치)
init();
