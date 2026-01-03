# InstaClone 2 프로젝트 명세서 (Project Workflow Specification) v2.0

이 문서는 **Instagram**을 레퍼런스로 하여, 실제 서비스 수준의 완성도를 목표로 하는 강화된 명세서입니다.

> **Note**: 최신 시스템 구조와 기능 명세는 **`instaClone_2.md`** 문서를 참고하세요.

## 1. 기술 스택 확정 (Technology Stack)

- **Frontend (SPA)**:
  - **Framework**: `React` + `Vite`
  - **Language**: `TypeScript` (Strict Mode)
  - **Styling**: `TailwindCSS` (Mobile First Design)
  - **Icons**: `Lucide React` or `Heroicons`
  - **State Management**: `Zustand` (Global Store: User, Modal, Toast)
- **Backend (API)**:
  - **Framework**: `Python Flask` or `FastAPI` (Async 추천)
  - **Auth**: `JWT` (Access + Refresh Token)
- **Database**:
  - **RDBMS**: `MariaDB`
- **Infrastructure**:
  - **Storage**: Local Filesystem (Dev) -> AWS S3 (Prod) interface design.

## 2. 데이터베이스 스키마 설계 (Enhanced Schema)

인스타그램의 핵심 UX(탐색, 알림, 저장)를 지원하기 위한 테이블이 추가되었습니다.

### Core Tables

- **Member**: `userKey`, `userID`, `userPW`, `name`, `profileImg`, `bio`, `website`
- **Post**: `postKey`, `userKey`, `caption`, `location`, `createdAt`
- **Media**: `mediaKey`, `postKey`, `url`, `type` (IMAGE/VIDEO), `order` (Carousel 지원)
- **Comment**: `commentKey`, `postKey`, `userKey`, `content`, `parentKey` (대댓글), `createdAt`

### Interaction Tables

- **Likes**: `postKey`, `userKey`, `createdAt`
- **Follow**: `followerKey`, `followingKey`, `createdAt`
- **Bookmark**: `userKey`, `postKey`, `createdAt` (게시물 저장 기능)

### Discovery & Notification Tables

- **Hashtag**: `tagKey`, `tagName`, `count`
- **PostHashtag**: `postKey`, `tagKey`
- **Notification**: `notiKey`, `receiverKey`, `senderKey`, `type` (LIKE, COMMENT, FOLLOW), `targetKey` (Post/Comment ID), `isRead`, `createdAt`

## 3. 핵심 기능 및 API 엔드포인트

### A. 인증 & 유저 (Auth & User)

- `POST /auth/register`, `POST /auth/login`
- `GET /users/:username`: 프로필 정보 + 게시물 그리드/저장됨/태그됨
- `PUT /users/profile`: 프로필 수정 (이미지, 소개)

### B. 게시글 & 피드 (Post & Feed)

- `POST /posts`: 게시글 생성 (다중 이미지/비디오 + 캡션 + 해시태그 파싱)
- `GET /feed`: 메인 피드 (팔로잉 게시글 + 최신/인기 알고리즘)
- `GET /explore`: 탐색 탭 (해시태그 기반 또는 인기 게시글)

### C. 검색 & 탐색 (Search)

- `GET /search/users?q={query}`: 유저 검색 (아이디/이름)
- `GET /search/tags?q={query}`: 해시태그 검색 및 게시글 집계

### D. 알림 (Activity)

- `GET /notifications`: 내 소식 (좋아요, 팔로우, 댓글 알림)
- `PATCH /notifications/:id/read`: 읽음 처리

## 4. 프로젝트 폴더 구조 계획

```text
/
├── backend/
│   ├── app/
│   │   ├── controllers/ # Request handling
│   │   ├── services/    # Business logic (Hashtag parsing, Feed gen)
│   │   ├── models/      # DB Models
│   │   └── utils/       # JWT, S3 uploader
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/  # Button, Input, Modal
│   │   │   ├── feed/    # PostItem, Actions
│   │   │   └── layout/  # Sidebar (PC), BottomNav (Mobile)
│   │   ├── hooks/       # useLike, useFollow
│   │   └── services/    # API calls
```

## 5. UI/UX 디자인 가이드 (Instagram-like)

- **Layout**:
  - Mobile: 상단 헤더, 하단 탭바 (홈, 검색, 업로드, 릴스, 프로필)
  - Desktop: 좌측 사이드바 네비게이션
- **Interactions**:
  - 더블 클릭으로 좋아요 (Heart Animation)
  - 스켈레톤 로딩 (Loading Skeletons)
  - 모달 기반의 게시글 상세 보기 (PC버전)
