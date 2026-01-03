# InstaClone Project Troubleshooting Guide

이 문서는 프로젝트 개발 과정에서 발생한 주요 오류와 해결 방법을 다룹니다. 추후 자동화 구축 시 동일한 문제를 예방하기 위해 작성되었습니다.

## 1. 환경 설정 (Environment Setup)

### 🔴 Port Conflict (포트 충돌)

- **증상**: `Address already in use` 에러 발생하며 서버 실행 실패.
- **원인**: 백엔드(5000), 프론트엔드(3000) 포트가 이미 사용 중이거나, MacOS의 AirPlay Receiver(5000)와 충돌.
- **해결**:
  ```bash
  # 5000번 포트 프로세스 종료
  lsof -t -i:5000 | xargs kill -9
  ```
  - 자동화 시 서버 시작 전 포트 점검 및 종료 로직 추가 필요.

### 🔴 Python Virtual Environment (가상환경)

- **증상**: `ModuleNotFoundError: No module named 'flask'` 등의 에러.
- **원인**: 가상환경(`venv`)이 활성화되지 않은 상태에서 패키지 설치나 실행 시도.
- **해결**: 모든 백엔드 명령어 실행 전 활성화 필수.
  ```bash
  source venv/bin/activate
  ```

### 🔴 Node.js Version Compatibility

- **증상**: Frontend 빌드 시 의존성 에러 또는 문법 에러.
- **원인**: 최신 라이브러리와 구버전 Node.js 간의 호환성 문제.
- **해결**: Node.js 18+ 사용 권장. 필요 시 `package.json`의 의존성을 다운그레이드하여 호환성 확보.

---

## 2. 데이터베이스 (Database)

### 🔴 DB Connection Error

- **증상**: `Access denied`, `Can't connect to server`.
- **원인**:
  - `config.py`의 `SQLALCHEMY_DATABASE_URI` 형식이 잘못됨.
  - MariaDB 사용 시 드라이버(`pymysql`) 누락.
- **해결**:
  - `pip install pymysql` 설치.
  - URI 형식 준수: `mysql+pymysql://user:password@host:port/dbname`

### 🔴 Migration Issues

- **증상**: 테이블이 생성되지 않거나 스키마 불일치.
- **원인**: `app/models/__init__.py` 등에서 모델을 import 하지 않아 Flask-Migrate가 감지 실패.
- **해결**: 마이그레이션 스크립트 실행 전 모든 모델 파일을 명시적으로 import.

---

## 3. 백엔드 (Backend)

### 🔴 Blueprint Registration

- **증상**: API 호출 시 `404 Not Found`.
- **원인**: 새로 만든 라우트(Blueprint)가 `app/__init__.py`에 등록(`app.register_blueprint`)되지 않음.
- **해결**: 새로운 기능을 추가할 때마다 반드시 Blueprint 등록 절차 수행.

### 🔴 Static File Serving & CORS

- **증상**: 프론트엔드에서 업로드한 이미지 접근 불가 (엑박).
- **원인**: 프론트엔드(3000)에서 백엔드(5000)의 로컬 파일 경로(`/static/...`)로 직접 접근 시 도메인/포트 불일치.
- **해결**:
  - 이미지 URL 생성 시 전체 경로 포함 (`http://localhost:5000/static/...`).
  - CORS 설정 확인 (`flask-cors`).

---

## 4. 프론트엔드 (Frontend)

### 🔴 Routing Issues

- **증상**: 로그인/회원가입 외 페이지 접근 불가 (빈 화면 또는 404).
- **원인**: `App.tsx` 또는 `main.tsx`에 라우터 정의 누락.
- **해결**: `react-router-dom`의 `<Routes>` 내에 모든 페이지 컴포넌트 등록.

### 🔴 Syntax Errors (Import Position)

- **증상**: 컴포넌트 수정 중 빌드 에러 (`SyntaxError`).
- **원인**: `import` 문이 컴포넌트 함수 내부나 `return` 문 중간에 삽입됨 (자동화 실수).
- **해결**: 모든 `import` 문은 파일 최상단에 위치하도록 코드 수정 로직 검증.

### 🔴 Real Data Integration

- **증상**: UI는 보이지만 데이터가 더미(Placeholder) 값임.
- **해결**:
  - 백엔드 API 명세에 맞춰 `axios`(`client.ts`) 호출.
  - 데이터 로딩 상태(`loading`), 에러 상태(`error`) 처리 구현.
  - `useEffect`를 통해 컴포넌트 마운트 시 데이터 fetch.

---

## 5. 자동화 가이드 (Future Automation Tips)

1. **의존성 순서**: 모델 정의 -> DB 마이그레이션 -> API 구현 -> 프론트엔드 연동 순서 준수.
2. **파일 검증**: 코드 수정(`replace_file_content`) 후 반드시 문법 오류(Lint) 체크.

## 6. 최근 해결 및 개선 사례 (Recent Fixes & Improvements)

### 🔴 Profile Loading Error (프로필 로딩 오류)

- **증상**: 프로필 페이지 접근 시 "프로필을 불러오는 중 오류가 발생했습니다" 메시지 출력.
- **원인**: `Layout.tsx`에서 `user` 정보가 로딩되기 전에 `/profile/undefined` 링크가 생성됨.
- **해결**: `Layout.tsx`에서 `user?.userID` 체크 로직 추가.

### 🔴 Network Error 500 (네트워크 오류)

- **증상**: 프론트엔드에서 'Network Error' 팝업.
- **원인**: `user.py`에서 `Bookmark` 모델 import 누락.
- **해결**: `from app.models.interaction import Bookmark` 추가.

### 🟡 Feature: Edit Profile (프로필 편집 기능)

- **요청**: 편집 버튼 무반응.
- **해결**: `EditProfileModal` 추가 및 `PATCH /users/<id>` API 구현.

### 🟡 Feature: View Comments (댓글 보기)

- **요청**: 댓글 보기 텍스트 클릭 시 반응 없음.
- **해결**: `FeedPost.tsx`에 `toggleComments` 구현.

### 🟡 Feature: Profile View Options (프로필 보기 옵션)

- **요청**: 그리드/피드 뷰 탭 필요.
- **해결**: `ProfilePage.tsx`에 탭 UI 추가 및 `FeedPost` 리스트 렌더링.

### 🟡 UI: Image Aspect Ratio (이미지 비율)

- **요청**: 이미지가 잘리지 않고 전체가 보이도록 요청.
- **해결**: `object-cover` -> `object-contain` 변경.

### 🟡 Feature: Search UX (검색 사용자 경험)

- **요청**: 검색 버튼이 없어 검색 방식을 모르겠음. 자동 검색 요청.
- **해결**: `SearchPage.tsx`에 Debounce(0.3s)를 적용한 자동 검색 기능(`useEffect`) 구현.

### 🟡 Feature: Grid to Feed Navigation (그리드 -> 피드 이동)

- **요청**: 그리드에서 게시물 클릭 시 모달 대신 피드 뷰로 이동하여 해당 위치로 스크롤.
- **해결**:
  - `ProfilePage.tsx`: `targetPostId` 상태 추가.
  - 그리드 클릭 시 `activeTab`을 'feed'로 변경하고 `scrollIntoView` 실행.

### 🟡 UI: Profile Feed Sizing (프로필 피드 크기 조정)

- **요청**: 프로필 내 피드 보기 화면이 너무 커서 부담스러움.
- **해결**: `ProfilePage.tsx`의 피드 목록 컨테이너에 `max-w-xl`, `mx-auto` 클래스를 추가하여 적절한 너비로 중앙 정렬.

### 🔴 Bug: Missing Notifications (알림 미수신)

- **증상**: 좋아요, 댓글, 팔로우 발생 시 알림 탭에 아무것도 뜨지 않음.
- **원인**: 백엔드 `interaction.py` (좋아요/댓글/팔로우 처리)에서 `Notification` 테이블에 데이터를 생성하는(`db.session.add(noti)`) 로직이 누락되어 있었음.
- **해결**: `toggle_like`, `add_comment`, `toggle_follow` 함수 내에 알림 생성 로직 추가.

### 🟡 Feature: Notification Deep Linking (알림 클릭 이동)

- **요청**: 알림(좋아요, 댓글) 클릭 시 해당 게시물로 바로 이동 기능.
- **해결**:
  - `NotificationPage.tsx`: 알림 텍스트를 `/profile/{myID}?post={postID}` 링크로 감쌈.
  - `ProfilePage.tsx`: URL 쿼리 파라미터(`?post=`)를 감지하여 자동으로 피드 탭으로 전환하고 해당 게시물로 스크롤.

### 🟡 Bug: Feed Bookmark UX (피드 북마크 작동 의심)

- **증상**: 피드에서 북마크 버튼을 눌러도 반응이 없거나 느리다는 느낌.
- **원인**: 네트워크 응답을 기다린 후 아이콘을 변경하는 방식이라 반응이 늦을 수 있고, 아이콘의 `fill` 속성이 명시적이지 않았음.
- **해결**: `FeedPost.tsx`에 Optimistic Update(선반영 후처리) 로직을 적용하여 즉각적인 반응을 제공하고, `fill` 속성을 명시적으로 추가하여 시인성 개선.

### 🟡 Feature: Saved Posts Tab (저장됨 탭 구현)

- **요청**: 프로필의 '저장됨' 탭이 준비 중으로만 표시됨. 실제 저장된 글 목록을 보고 싶음.
- **해결**:
  - `backend`: `GET /users/<id>/bookmarks` 엔드포인트 구현 (본인 확인 보안 로직 포함).
  - `ProfilePage.tsx`: '저장됨' 탭 클릭 시 API를 호출하여 저장한 게시물을 그리드 형태로 표시.
  - `ProfilePage.tsx`: '저장됨' 탭 클릭 시 API를 호출하여 저장한 게시물을 그리드 형태로 표시.
  - **(Bug Fix) 북마크 저장 기능 최종 수정**: 낙관적 업데이트(Optimistic UI) 시 서버 응답과 동기화되지 않던 로직을 보완하고, 백엔드에 예외 처리 및 트랜잭션 롤백 로직을 추가하여 데이터 정합성을 확보함. 또한 아이콘 렌더링 방식을 개선하여 상태 변화가 사용자에게 즉각적이고 정확하게 전달되도록 함.
  - **(Bug Fix) 북마크(Saved) 탭 이미지 미출력 해결**: 'Saved' 탭에서 북마크한 게시물들이 보이지 않던 문제를 해결함. 백엔드 `get_user_bookmarks` API 응답 형식을 일반 게시물 형식(`media`, `author` 포함)으로 표준화하고, 프론트엔드에서 이를 그리드와 리스트 뷰 모두에서 정상적으로 렌더링하도록 수정함.
  - **(UX 개선)** 저장된 게시물 클릭 시, '내 피드' 탭으로 이동하면 타인의 게시물이 보이지 않는 문제가 있어, **탭 이동 없이 '저장됨' 탭 내부에서 리스트 뷰로 전환**되도록 수정. (그리드/리스트 보기 토글 추가)
  - **(Bug Fix)** 저장된 게시물 클릭 시 프로필로 리다이렉트되거나 내용이 안 뜨는 문제: 백엔드 `get_user_bookmarks`에서 `user` 정보(작성자)가 누락되어 발생. API 응답에 작성자 정보(`userID`, `profileImg`)를 포함시켜 해결.
  - **(UX 개선)** '새 게시물 만들기' 시, 미리보기 이미지가 정사각형(`object-cover`)으로 잘리지 않고, 원본 비율을 유지(`object-contain`)하며 여백은 검은색으로 처리되도록 수정.
  - **(기능 추가) 댓글(Comments) 개수 표시 및 실시간 업데이트**: 피드에서 각 게시물에 달린 댓글의 총 개수를 표시하고, 사용자가 댓글을 작성하면 페이지 새로고침 없이 즉시 개수가 증가하고 목록에 반영되도록 개선함.
  - **(기능 추가) 댓글(Comments) 기능 구현**: 피드 게시물 하단에 댓글 목록을 확인하고 직접 댓글을 작성할 수 있는 기능을 추가함. `FeedPost.tsx`에 댓글 페칭 및 작성 UI를 통합하고, 백엔드 API와 실시간 연동 처리.
  - **(기능 추가) 프로필 피드 탭 구현**: 프로필 페이지에서 사용자의 게시물을 피드 형식(리스트 뷰)으로 한 번에 볼 수 있는 전용 'Feed' 탭을 추가함. 기존 'Posts' 탭의 그리드 뷰와 상호 보완적으로 작동하도록 구성.
  - **(기능 추가) 게시물 업로드 기능 구현**: 상단 헤더에 'Create' 버튼을 추가하고, 이미지/동영상 업로드와 캡션 작성이 가능한 `CreatePostModal`을 구현함. 백엔드 `POST /posts/` API와 연동하여 실제 파일 업로드 처리.
  - **(기능 추가) 프로필 수정 기능 구현**: 프로필 페이지의 'Edit Profile' 버튼을 활성화함. `EditProfileModal.tsx`를 구현하여 이름, 바이오, 웹사이트, 그리고 프로필 이미지 업로드가 가능하도록 개선함. 백엔드 `PUT /users/profile` API가 파일 업로드를 지원하도록 보완함.
  - **(Bug Fix) 메인 피드 빈 화면 해결**: 기존에는 본인이 팔로우한 사용자의 게시물만 피드에 노출되어, 팔로우가 없는 신규 사용자는 빈 화면만 보게 되는 문제가 있었음. 백엔드 `get_feed` 로직을 수정하여 모든 사용자의 게시물이 최신순으로 노출되도록(Global Feed) 변경하여 첫 방문 시에도 풍부한 콘텐츠를 볼 수 있게 함.
  - **(Bug Fix) 정적 파일(이미지) 로딩 오류 해결**: 프론트엔드에서 백엔드의 정적 파일('/static/uploads/...')에 접근할 때 Base URL이 누락되어 이미지가 뜨지 않던 문제를 해결함. `client.ts`에 `getImageUrl` 헬퍼 함수를 추가하고, 모든 이미지 관련 컴포넌트(`FeedPost`, `ProfilePage` 등)에서 이 함수를 사용하도록 수정함.
  - **(Bug Fix) 프로필 페이지 게시물 미노출 해결**: 프로필 페이지에서 사용자가 올린 게시물이 보이지 않던 문제를 해결함. 백엔드에 특정 사용자의 게시물만 가져오는 API(`GET /posts/user/<userID>`)를 추가하고, 프론트엔드 `ProfilePage.tsx`에서 이 API를 호출하도록 주석 처리된 로직을 활성화 및 보완함.
  - **(기능 추가) 알림 시스템 강화**: 좋아요, 팔로우 발생 시 실제 `Notification` 레코드가 생성되도록 백엔드 로직 보완 및 알림 페이지 연동.

### 🔴 Critical: Login Fails with 403 Forbidden / Backend Unreachable

- **증상**: 로그인 시도 시 `403 Forbidden` 발생, 포트 5000번 접속 거부.
- **원인**: macOS **AirPlay Receiver**가 5000번 포트 점유. `flask run`은 기본적으로 5000번 사용.
- **해결**:
  1. 백엔드 포트를 **5001**번(또는 다른 포트)으로 변경.
  2. `backend/run.py`: `app.run(port=5001)`
  3. `backend/.env`: `FLASK_RUN_PORT=5001` (FLASK 자동 실행 명령어가 이 설정을 따름)
  4. `frontend/src/api/client.ts`: `baseURL`을 `http://127.0.0.1:5001`로 변경.
  5. 서버 재시작.

### 🔴 Issue: Images Not Loading (Broken Images)

- **증상**: 포트 변경 후 프로필, 게시물 이미지가 깨져 보임.
- **원인**: 프론트엔드의 이미지 URL 생성 유틸리티가 잘못된 포트를 가리킴.
- **해결**:
  - `frontend/.env` 파일을 확인하여 `VITE_API_URL`이 올바른 백엔드 주소(`http://127.0.0.1:5001`)인지 확인하세요.
  - 코드는 이제 환경 변수를 사용하도록 개선되었습니다 (`import.meta.env.VITE_API_URL`).
