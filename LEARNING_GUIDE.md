# 🦅 InstaClone 프로젝트 코드 학습 가이드

InstaClone 프로젝트 코드를 가장 효과적으로 **교육용(Educational)**으로 학습하실 수 있는 추천 순서를 정리했습니다.
데이터의 구조부터 시작해서, 데이터가 흐르는 API, 그리고 화면에 보여지는 순서대로 따라가시면 전체 흐름을 이해하기 가장 좋습니다.

---

## 1. 🏛️ 백엔드 (데이터와 서버 기초)

먼저 "무엇을 저장하고 어떻게 처리하는지" 이해하는 것이 가장 중요합니다.

### 1. `backend/models.py` (가장 중요 ⭐)

- **학습 포인트:** 데이터베이스 스키마 설계.
- `User`, `Post`, `Comment` 테이블이 어떤 필드를 가지고 있고, 서로 어떻게 연결(Relationship)되어 있는지 파악합니다.

### 2. `backend/config.py` & `backend/app.py`

- **학습 포인트:** Flask 앱의 시작점.
- DB 연결 설정, 보안 키 설정, 그리고 `Blueprint`(라우터)들이 어떻게 등록되는지 구조를 봅니다.

### 3. `backend/routes/auth.py`

- **학습 포인트:** 인증의 기초.
- 회원가입과 로그인 시 비밀번호 해싱(`bcrypt`)과 JWT 토큰 발급 과정을 이해합니다.

### 4. `backend/routes/feed.py` & `backend/routes/user.py`

- **학습 포인트:** 실제 비즈니스 로직.
- 게시물을 생성(파일 업로드 포함)하고, 피드를 조회하는 핵심 기능을 공부합니다.

---

## 2. 🌉 프론트엔드 - 기반 (통신과 상태)

화면을 그리기 전에, 백엔드와 연결하는 "다리" 역할을 먼저 봅니다.

### 5. `frontend/src/lib/axios.ts`

- **학습 포인트:** API 통신 설정.
- JWT 토큰을 자동으로 헤더에 싣는 `Interceptor` 패턴을 이해합니다.

### 6. `frontend/src/store/authStore.ts`

- **학습 포인트:** 전역 상태 관리(Zustand).
- 로그인한 사용자 정보를 앱 어디서든 쓸 수 있게 저장하는 방법을 봅니다.

---

## 3. 🎨 프론트엔드 - 화면 (구조와 기능)

이제 실제 사용자가 보는 화면들이 어떻게 동작하는지 봅니다.

### 7. `frontend/src/App.tsx`

- **학습 포인트:** 라우팅.
- 어떤 URL에 어떤 페이지를 보여줄지 결정하고, `ProtectedRoute`(로그인 가드)가 어떻게 작동하는지 봅니다.

### 8. `frontend/src/components/Layout.tsx`

- **학습 포인트:** 공통 UI.
- 모든 페이지에 반복되는 사이드바와 메뉴가 어떻게 구성되는지 확인합니다.

### 9. `frontend/src/pages/LoginPage.tsx`

- **학습 포인트:** 폼 처리.
- 사용자 입력을 받아 API(`auth.py`)로 보내고, 성공 시 스토어(`authStore.ts`)를 업데이트하는 "인증의 완성"을 봅니다.

### 10. `frontend/src/pages/HomePage.tsx` & `frontend/src/components/PostCard.tsx`

- **학습 포인트:** 핵심 기능 시각화.
- 서버에서 게시물 리스트를 받아와서(`HomePage`), 각각의 컴포넌트(`PostCard`)로 그려내는 과정을 봅니다. 좋아요, 댓글 등의 상호작용 로직도 여기에 있습니다.

---

## 4. 🚀 심화 학습 (디테일)

### 11. `frontend/src/pages/ProfilePage.tsx` & Modals

- **학습 포인트:** 복합 기능.
- 탭 기능(게시물/저장됨) 구현과, 이미지 업로드를 위한 `FormData` 처리(`CreatePostModal`, `EditProfileModal`) 방법을 학습합니다.

---

> **Tip:** 각 파일에는 상세한 **한글 주석**이 달려 있으니, 코드를 읽으실 때 참고하시면 이해가 훨씬 빠릅니다! 😊
