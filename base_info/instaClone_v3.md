# InstaClone Project Documentation (v3.0 - Current)

> **Note**: 꼭 참고해야할 사항은 **`troubleshooting_guide.md`** 문서를 참고하세요.

## 1. Project Overview

사용자가 사진과 동영상을 공유하고, 팔로우, 좋아요, 댓글, 북마크를 통해 소통하는 SNS 플랫폼.

### Tech Stack

- **Frontend**: React, Vite, TailwindCSS, Zustand
- **Backend**: Flask, SQLAlchemy, Canvas (JWT Auth)
- **Database**: SQLite (Development) / MySQL (Production Ready)

---

## 2. Features (Current Implementation)

### 2.1 Authentication

- 회원가입 (중복 ID 체크), 로그인 (JWT 발급), 로그아웃.
- 인증 미들웨어 (`token_required`)를 통한 API 보안.

### 2.2 Feed (Main)

- 모든 사용자의 게시물을 최신순으로 조회.
- 게시물 생성 (이미지/비디오 업로드, 캡션, 위치).
- 게시물 내 좋아요, 댓글, 북마크(저장) 기능.
- `Optimistic Update` 적용으로 빠른 인터랙션 반응.

### 2.3 Profile

- **UserInfo**: 프로필 사진, 이름, 소개(Bio), 웹사이트, 팔로워/팔로잉/게시물 수.
- **Edit Profile**: 프로필 사진 및 정보 수정 모달.
- **Tabs**:
  - **Grid**: 내 게시물(썸네일) 보기.
  - **Feed**: 내 게시물(피드 형태) 보기. (Grid 클릭 시 스크롤 이동 Deep Linking)
  - **Saved**: 내가 북마크한 게시물 보기 (Grid/List 뷰 토글 지원).

### 2.4 Search

- 사용자 ID 또는 이름으로 검색 (Debounce 적용: 타이핑 멈춤 감지 자동 검색).
- 검색 결과 클릭 시 해당 유저 프로필로 이동.

### 2.5 Notifications

- **Like / Comment**: 내 글에 좋아요/댓글 발생 시 알림. 클릭 시 **해당 게시물로 딥링크 (`/profile/:id?post=:id`)**.
- **Follow**: 누군가 나를 팔로우하면 알림. 클릭 시 해당 유저 프로필로 이동.

---

## 3. Data Schema (Database Models)

### Member (User)

- `userKey` (PK): Int
- `userID`: String (Unique)
- `password`: String (Hashed)
- `name`, `bio`, `website`, `profileImg`: String

### Post

- `postKey` (PK): Int
- `userKey` (FK): 작성자
- `caption`, `location`: String
- `createdAt`: DateTime
- **Relationships**: `media`, `likes`, `comments`, `bookmarks`

### Media

- `mediaKey` (PK): Int
- `postKey` (FK)
- `url`: String (File Path)
- `type`: Enum ('IMAGE', 'VIDEO')

### Interaction

- **Like**: `postKey`, `userKey` (Composite PK)
- **Bookmark**: `postKey`, `userKey` (Composite PK)
- **Follow**: `followerKey`, `followingKey` (Composite PK)

### Comment

- `commentKey` (PK): Int
- `postKey` (FK)
- `userKey` (FK)
- `content`: String
- `parentKey`: Int (Self-referencing for replies - planned)

### Notification

- `notiKey` (PK): Int
- `receiverKey` (FK): 알림 받는 사람
- `senderKey` (FK): 행동 한 사람 (알림 유발자)
- `type`: Enum ('LIKE', 'COMMENT', 'FOLLOW')
- `targetKey`: Int (Post ID for LIKE/COMMENT)
- `isRead`: Boolean

---

## 4. API Spec Summary

### Auth

- `POST /auth/signup`
- `POST /auth/login`

### Feed

- `GET /posts`: 전체 피드 조회
- `POST /posts`: 게시물 업로드

### User & Profile

- `GET /users/<id>`: 프로필 정보
- `GET /users/<id>/posts`: 유저 작성 글
- `GET /users/<id>/bookmarks`: 유저 저장한 글 (본인만)
- `PATCH /users/<id>`: 프로필 수정
- `POST /users/<id>/follow`: 팔로우 토글

### Interactions

- `POST /posts/<id>/like`
- `POST /posts/<id>/bookmark`
- `POST /posts/<id>/comments` (Create)
- `GET /posts/<id>/comments` (List)

### Search

- `GET /search/users?q=<keyword>`

### Notification

- `GET /notifications`
- `PATCH /notifications/<id>/read`

---

## 5. Key UX Flows

### Deep Linking (Notification -> Post)

1. 사용자가 알림 탭에서 '좋아요/댓글' 알림 클릭.
2. `/profile/ME?post=TARGET_ID`로 이동.
3. `ProfilePage`가 쿼리 파라미터를 파악하고 'Feed' 탭 활성화 & 해당 게시물로 자동 스크롤.

### Saved Posts View

1. 프로필 '저장됨' 탭 클릭.
2. 기본 Grid View로 저장된 글 확인.
3. 글 클릭 시 **페이지 이동 없이** List View(피드 형태)로 전환되어 상세 내용 확인 가능.
