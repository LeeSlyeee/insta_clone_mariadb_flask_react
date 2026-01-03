# InstaClone 2 Consolidated Project Reference

> **Note**: 꼭 참고해야할 사항은 **`troubleshooting_guide.md`** 문서를 참고하세요.

이 문서는 InstaClone 2 프로젝트의 모든 시스템 구조, 기능 명세, 데이터베이스 설계 및 트러블슈팅 사례를 하나로 통합한 마스터 가이드입니다. DB, 백엔드, 프론트엔드 자동화 구현의 핵심 자료로 활용됩니다.

---

## 1. 프로젝트 개요 및 가이드라인

### 1.1 개요

사용자가 사진과 동영상을 공유하고, 팔로우, 좋아요, 댓글, 북마크를 통해 소통하는 서비스 수준의 SNS 플랫폼.
레퍼런스는 "https://www.instagram.com/"을 참고하여 제작.

### 1.2 개발 원칙 (Development Guidelines)

- **TDD (Test Driven Development)**: 테스트 주도 개발 방법론 적용.
- **SRP (Single Responsibility Principle)**: 하나의 로직은 하나의 기능만 담당.
- **Decoupling**: 상호 의존성을 최소화하여 독립적인 모듈 구성.
- **설명 가능한 코드**: 네이밍과 구조를 통해 의도가 명확히 전달되도록 작성.
- **중복 제거**: 반복되는 로직을 통합하여 관리.

---

## 2. 기술 스택 (Technology Stack)

- **Frontend**: React + Vite, TypeScript, TailwindCSS, Zustand (State Management), Lucide React (Icons)
- **Backend**: Python Flask, SQLAlchemy (ORM), JWT (Access + Refresh Token)
- **Database**:
  - **MariaDB (Mandatory)**: 모든 환경(개발/운영)에서 MariaDB 사용을 원칙으로 하며, 다른 DB(SQLite 등)는 고려하지 않음.
- **Infrastructure**: Local Filesystem Storage (Dev) -> Cloud Storage interface

---

## 3. 데이터베이스 및 스키마 설계

### 3.1 논리적 데이터 모델 (Core Tables)

- **Member**: 유저 정보 (ID, PW, 이름, 프로필 이미지, 소개, 웹사이트)
- **Post**: 게시글 정보 (캡션, 위치, 작성일)
- **Media**: 다중 미디어 지원 (이미지/비디오 URL, 타입, 정렬 순서)
- **Comment**: 댓글 및 대댓글 (내용, 부모 댓글 키, 깊이)
- **Likes**: 게시글 좋아요 매핑
- **Follow**: 팔로워-팔로잉 매핑
- **Bookmark**: 게시글 저장 기능 매핑
- **Notification**: 알림 정보 (수신자, 발신자, 타입, 타겟 게시글, 읽음 여부)

### 3.2 물리적 스키마 (DDL Summary)

```sql
CREATE DATABASE IF NOT EXISTS `instaclone_DB3` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `instaclone_DB3`;

-- Member Table
CREATE TABLE `Member` (
    `userKey` INT AUTO_INCREMENT PRIMARY KEY,
    `userID` VARCHAR(50) NOT NULL UNIQUE,
    `userPW` VARCHAR(255) NOT NULL,
    `name` VARCHAR(100),
    `bio` TEXT,
    `website` VARCHAR(255),
    `profileImg` VARCHAR(255)
);

-- Post Table
CREATE TABLE `Post` (
    `postKey` INT AUTO_INCREMENT PRIMARY KEY,
    `userKey` INT NOT NULL,
    `caption` TEXT,
    `location` VARCHAR(255),
    `createdAt` DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `FK_Post_Member` FOREIGN KEY (`userKey`) REFERENCES `Member` (`userKey`) ON DELETE CASCADE
);

-- Media Table
CREATE TABLE `Media` (
    `mediaKey` INT AUTO_INCREMENT PRIMARY KEY,
    `postKey` INT NOT NULL,
    `url` VARCHAR(500) NOT NULL,
    `type` VARCHAR(20) NOT NULL,
    `order` INT DEFAULT 0,
    CONSTRAINT `FK_Media_Post` FOREIGN KEY (`postKey`) REFERENCES `Post` (`postKey`) ON DELETE CASCADE
);

-- Interaction Tables (Likes, Follow, Bookmark)
-- ... (Composite Keys used for high performance)
```

---

## 4. 필수 구현 기능 및 주요 해결 사례 (Features & Bug Fixes)

유저의 생산성과 서비스 완성도를 위해 반드시 포함되어야 할 기능 및 과거 해결 사례 목록입니다.

### 4.1 핵심 기능 (Essential Features)

- **회원가입/로그인**: 중복 체크 및 JWT 기반 보안 인증.
- **게시물 업로드**: 다중 파일 업로드 처리 및 캡션/작성 위치 저장.
  - **동적 이미지 표시**: 이미지 원본 비율 유지하며 가로/세로 길이 자동 조정 (컨테이너 최대 높이 600px, 세로 긴 이미지는 가로 길이에 맞춰 축소)
- **글로벌 피드**: 팔로우 여부와 상관없이 모든 사용자의 최신 게시물 노출 (첫 방문 유저 경험 개선).
  - **비로그인 액세스**: 로그인하지 않은 사용자도 피드 조회 가능 (게시물 클릭/좋아요 등 상호작용 시 로그인 유도).
- **팔로우 시스템**: 팔로우/팔로잉 관리 및 팔로워/팔로잉 리스트 구현.
- **피드 삭제**: 게시물 삭제 시 관련된 미디어 파일도 함께 삭제.
- **게시물 공유**: Send 아이콘 클릭 시 게시물 링크를 클립보드에 복사하여 공유 가능.
- **프로필 관리**: 프로필 정보 수정 및 프로필 이미지 업로드.
  - **비로그인 조회**: 타인의 프로필 페이지는 로그인 없이 조회 가능 (팔로우 버튼 클릭 시 로그인 유도).
  - **비밀번호 변경**: 기존 비밀번호 인증 후 새 비밀번호로 변경 (Settings 아이콘을 통한 접근)
  - **프로필 네비게이션**: 피드 및 댓글에서 작성자 아이디 클릭 시 해당 사용자 프로필로 이동
- **댓글 시스템**: 댓글 개수 표시, 페칭 및 실시간 업데이트 연동.
  - **인라인 댓글 뷰**: 피드 카드 내부에 댓글 섹션 통합
  - **미리보기 모드**: 최대 3개 댓글만 표시 후 "View all X comments" 클릭 시 전체 댓글 표시
  - **댓글 입력**: 카드 하단에 댓글 작성 필드 항시 표시
- **알림 시스템**: 좋아요, 댓글, 팔로우 발생 시 실시간 알림 생성 및 탭 연동.
- **북마크(Saved)**: 게시물 저장 기능 및 프로필 내 전용 탭(그리드/리스트 뷰) 구현.
  - **상세 보기**: 북마크한 게시물 클릭 시 모달로 상세 내용 표시
- **검색 기능**: Debounce를 적용한 유저 ID/이름 실시간 자동 검색.
- **반응형 디자인**: 모바일 우선 디자인(Tailwind) 및 PC 사이드바 네비게이션.
- **프로필 FEED 뷰**: 프로필 페이지에 "FEED" 탭 추가. 순서는 POSTs > FEED > SAVED 순서로. 게시물을 그리드가 아닌 피드 형태(리스트)로 볼 수 있어 상세 내용 확인 편의.

### 4.2 주요 해결 및 개선 사례 (Bug Fixes & UX Optimization)

- **상태 동기화 문제**: Optimistic Update 적용 후 서버 응답(`isBookmarked`, `isLiked`)과 프론트엔드 상태를 강제로 일치시켜 데이터 정합성 확보.
- **이미지 로딩 최적화**: 백엔드 포트 변경(5000->5001)에 따른 정적 파일 URL 생성 유틸리티(`getImageUrl`) 보완.
- **레이아웃 및 네비게이션**: 알림 클릭 시 특정 게시물로 이동하는 딥링크(`/profile/:id?post=:id`) 및 자동 스크롤 기능.
- **성능 개선**: 검색 결과 페칭 시 Debounce(0.3s) 적용으로 불필요한 API 호출 최적화.
- **데이터 구조 표준화**: 글로벌 피드 응답을 객체 형태(`{ posts, has_next, total }`)로 표준화하고 프론트엔드 대응 로직 구현.
- **데이터 미출력 문제**: `get_user_posts` 등 주요 API 응답에 상호작용 상태(좋아요/북마크 여부) 필드를 반드시 포함하여 렌더링 오류 방지.
- **환경 오염 방지**: `._*` 메타데이터 및 `__pycache__` 파일로 인한 Flask Migration 에러 해결을 위한 정제 프로세스 정립.

---

## 5. API 명세 요약

| Category   | Method   | Endpoint                           | Description                  |
| :--------- | :------- | :--------------------------------- | :--------------------------- |
| **Auth**   | POST     | `/auth/signup`                     | 회원가입                     |
|            | POST     | `/auth/login`                      | 로그인 (JWT 발급)            |
| **Feed**   | GET      | `/posts`                           | 전체 피드 조회 (Pagination)  |
|            | POST     | `/posts`                           | 게시물 업로드                |
| **User**   | GET      | `/users/<id>`                      | 프로필 정보 조회             |
|            | GET      | `/users/<id>/posts`                | 특정 유저의 게시물 목록      |
|            | GET      | `/users/<id>/bookmarks`            | 내가 저장한 게시물           |
|            | PUT      | `/users/profile`                   | 내 프로필 수정 (이미지 포함) |
| **Inter.** | POST     | `/interactions/post/<id>/like`     | 좋아요 토글                  |
|            | POST     | `/interactions/post/<id>/bookmark` | 북마크 토글                  |
|            | GET/POST | `/posts/<id>/comments`             | 댓글 목록 조회 및 생성       |
| **Noti.**  | GET      | `/notifications`                   | 알림 목록 조회               |

---

## 6. 트러블슈팅 및 환경 설정 (Environment Configuration)

- **Port Management**: MacOS Control Center/AirPlay(5000) 충돌 방지를 위해 **5001번 포트** 고정 사용. (빌드 시 5000 포트 점유 여부 확인 필수)
- **Static Files**: 업로드된 이미지는 서버의 `/static/uploads` 경로에 저장되며, 프론트엔드에서는 `getImageUrl` 헬퍼를 통해 전체 URL로 접근.
- **File System Protection (macOS/Shared Drive)**:
  - 외부 저장소 또는 공유 폴더 사용 시 `._*` 메타데이터 파일이 Python 인터프리터의 `SyntaxError`를 유발할 수 있음.
  - 예방 조치: `find . -name "._*" -delete` 명령으로 정기적 정제 필요.
  - 바이트코드 생성 억제: `export PYTHONDONTWRITEBYTECODE=1` 설정 추천.
- **Migration Fresh Rebuild**:
  - 마이그레이션 이력이 꼬였을 경우: `Drop Database` -> `migrations/ folder delete` -> `flask db init` -> `migrate` -> `upgrade` 순으로 초기화 진행.
- **CORS**: 프론트엔드 도메인에 대해 `flask-cors` 허용 필수.
- **Error Handling**: API 실패 시 사용자에게 직관적인 Alert 또는 UI 피드백(Optimistic Rollback) 제공.
- **SPA 라우팅 지원**: Python `http.server`는 SPA 라우팅을 지원하지 않아 직접 URL 접근 시 404 발생. `spa_server.py`를 생성하여 모든 경로를 `index.html`로 리다이렉트하도록 설정.
- **검색 API 엔드포인트 수정**: 프론트엔드 Search 컴포넌트가 `/search/?q=`를 호출했으나 백엔드는 `/search/users?q=`로 등록되어 있어 검색 실패. 프론트엔드를 `/search/users?q=`로 수정.
- **UI 한글화**: 한국 사용자를 위해 모든 UI 메시지, 오류, 안내 문구를 한글로 번역. index.html의 lang 속성을 "ko"로 설정하여 접근성 및 SEO 최적화.
