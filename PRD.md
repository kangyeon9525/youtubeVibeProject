# PRD: YouTube 클론 코딩 (YoutubeVide)

## 1. 프로젝트 개요

### 1.1 목적
YouTube의 핵심 기능을 구현한 동영상 공유 플랫폼 클론 프로젝트. 사용자가 영상을 업로드하고, 시청하고, 상호작용(좋아요, 댓글, 구독)할 수 있는 웹 애플리케이션을 개발한다.

### 1.2 기술 스택
| 영역 | 기술 |
|------|------|
| Frontend | React (Vite) |
| Backend | Node.js (Express.js) |
| Database | MongoDB Atlas |
| CSS | TailwindCSS |
| 애니메이션 | Framer Motion |
| 영상 저장 | 로컬 스토리지 (uploads 디렉토리) |
| 인증 | JWT (JSON Web Token) |

---

## 2. 사용자 흐름 (User Flow)

```
[비로그인 사용자]
  ├── 메인 페이지 (영상 목록 조회 가능)
  ├── 영상 상세 페이지 (시청 가능, 상호작용 불가)
  ├── 회원가입 → 로그인
  └── 로그인
        ↓
[로그인 사용자]
  ├── 메인 페이지 (영상 목록 조회)
  ├── 영상 업로드 페이지
  │     └── 영상 파일 업로드 + 메타데이터 입력 → 썸네일 자동 생성 → 업로드 완료
  ├── 영상 상세 페이지
  │     ├── 영상 재생 (스트리밍)
  │     ├── 좋아요 / 싫어요
  │     ├── 채널 구독 / 구독 해지
  │     └── 댓글 작성 / 대댓글 작성
  └── 로그아웃
```

---

## 3. 기능 상세 명세

### 3.1 회원가입 / 로그인 페이지

#### 회원가입
- **경로**: `/register`
- **필드**:
  - 이메일 (필수, 유효성 검증, 중복 확인)
  - 닉네임 (필수, 2~20자)
  - 비밀번호 (필수, 8자 이상)
  - 비밀번호 확인 (일치 여부 검증)
  - 프로필 이미지 (선택, 기본 이미지 제공)
- **처리**: 비밀번호 bcrypt 해싱 후 DB 저장
- **애니메이션**: 폼 진입 시 fade-in, 유효성 에러 시 shake 효과 (Framer Motion)

#### 로그인
- **경로**: `/login`
- **필드**:
  - 이메일
  - 비밀번호
- **처리**: JWT 토큰 발급 → localStorage 저장
- **추가**: 로그인 상태 유지 (토큰 만료 시 자동 로그아웃)

---

### 3.2 메인 페이지

- **경로**: `/`
- **기능**:
  - 전체 영상 목록을 그리드 형태로 표시
  - 각 영상 카드에 표시할 정보:
    - 썸네일 이미지
    - 영상 제목
    - 채널명 (업로더 닉네임)
    - 조회수
    - 업로드 일시 (상대 시간: "3일 전")
  - 카테고리별 필터링 (전체, 음악, 게임, 교육, 엔터테인먼트 등)
  - 무한 스크롤 또는 페이지네이션
- **비로그인 사용자**: 조회 가능
- **로그인 사용자**: 조회 가능 + 영상 업로드 버튼 표시
- **애니메이션**: 영상 카드 stagger fade-in, 카드 hover 시 scale-up 효과 (Framer Motion)

---

### 3.3 영상 업로드 페이지

- **경로**: `/upload`
- **접근 권한**: 로그인 사용자만
- **기능**:

#### 영상 파일 업로드
- 드래그 앤 드롭 또는 파일 선택으로 비디오 업로드
- 지원 포맷: MP4, WebM, AVI
- 파일 크기 제한: 최대 500MB
- 업로드 진행률 표시 (프로그레스 바)

#### 썸네일 자동 생성
- 업로드된 영상에서 자동으로 썸네일 캡처 (ffmpeg 활용)
- 영상의 특정 시점(예: 25%, 50%, 75%) 프레임 3장 자동 추출
- 사용자가 3장 중 1장 선택 또는 커스텀 썸네일 직접 업로드 가능

#### 메타데이터 입력
| 필드 | 필수 여부 | 설명 |
|------|-----------|------|
| 제목 | 필수 | 최대 100자 |
| 설명 | 선택 | 최대 5000자 |
| 카테고리 | 필수 | 드롭다운 선택 (음악, 게임, 교육, 엔터테인먼트, 스포츠, 기타) |
| 공개 범위 | 필수 | 공개 / 비공개 / 일부 공개(링크 공유) |
| 태그 | 선택 | 쉼표 구분, 최대 10개 |

- **애니메이션**: 드래그 영역 활성화 시 border pulse, 업로드 완료 시 체크 아이콘 pop-in (Framer Motion)

---

### 3.4 영상 상세 페이지

- **경로**: `/watch/:videoId`

#### 3.4.1 비디오 플레이어
- HTML5 `<video>` 태그 기반 커스텀 플레이어
- 기능:
  - 재생 / 일시정지
  - 볼륨 조절
  - 전체화면
  - 재생 시간 표시 및 탐색 (시크바)
  - 재생 속도 조절 (0.5x, 1x, 1.25x, 1.5x, 2x)
- 영상 스트리밍 재생 (Range Request 기반)
- 조회수 카운트 (페이지 진입 시 +1)

#### 3.4.2 영상 정보 표시
- 제목, 조회수, 업로드 일시
- 업로더 프로필 (프로필 이미지 + 닉네임 + 구독자 수)
- 영상 설명 (더보기 / 접기 토글)

#### 3.4.3 구독 기능
- **구독 버튼**: 영상 업로더 프로필 옆에 표시
- 로그인 사용자가 영상 업로더를 구독 / 구독 해지 가능
- **본인 채널 구독 불가**: 자신의 영상에서는 구독 버튼 비활성화 또는 숨김 처리
- 구독 시 버튼 상태 변경 ("구독" ↔ "구독중")
- 구독자 수 실시간 반영
- **애니메이션**: 구독 버튼 클릭 시 배경색 전환 + scale bounce (Framer Motion)

#### 3.4.4 좋아요 / 싫어요 (영상)
- 영상 단위 좋아요 / 싫어요 버튼
- 한 사용자당 하나만 선택 가능 (토글 방식)
  - 좋아요 누른 상태에서 싫어요 누르면 좋아요 해제 후 싫어요 적용
  - 같은 버튼 다시 누르면 해제
- 좋아요 수 표시 (싫어요 수는 비표시 — YouTube 현행 정책 반영)
- 로그인 사용자만 가능
- **애니메이션**: 좋아요/싫어요 클릭 시 아이콘 pop + 숫자 카운트 전환 효과 (Framer Motion)

#### 3.4.5 댓글 기능

##### 댓글 작성 및 조회
- 댓글 입력 영역: 텍스트 입력 + 등록 버튼
- 댓글 목록: 최신순 정렬
- 각 댓글 표시 정보:
  - 작성자 프로필 이미지 + 닉네임
  - 작성 시간 (상대 시간)
  - 댓글 내용
  - 좋아요 / 싫어요 버튼 + 좋아요 수
  - 답글 버튼

##### 대댓글 (Reply) 구조
- 댓글에 대한 답글 작성 가능 (1단계 이상 중첩 지원)
- **트리 구조 렌더링**:
  - 부모 댓글 아래 들여쓰기로 자식 댓글 표시
  - 깊이에 따라 들여쓰기 단계 증가 (최대 깊이 제한: 5단계)
  - "답글 N개 보기" / "답글 접기" 토글
- 대댓글에도 좋아요 / 싫어요 적용

##### 댓글 좋아요 / 싫어요
- 영상 좋아요와 동일한 토글 방식
- 댓글별 좋아요 수 표시

- **애니메이션**: 새 댓글 등록 시 slide-down + fade-in, 대댓글 펼침/접힘 시 height animate (Framer Motion AnimatePresence)

---

## 4. 데이터 모델 (MongoDB)

### 4.1 User
```javascript
{
  _id: ObjectId,
  email: String,          // unique
  nickname: String,       // unique
  password: String,       // bcrypt hashed
  profileImage: String,   // 프로필 이미지 URL
  subscribers: Number,    // 구독자 수 (캐싱)
  createdAt: Date
}
```

### 4.2 Video
```javascript
{
  _id: ObjectId,
  uploader: ObjectId,     // ref: User
  title: String,
  description: String,
  category: String,       // enum
  visibility: String,     // 'public' | 'private' | 'unlisted'
  tags: [String],
  videoUrl: String,       // 영상 파일 경로
  thumbnailUrl: String,   // 썸네일 이미지 경로
  views: Number,
  likes: Number,          // 캐싱
  dislikes: Number,       // 캐싱
  commentCount: Number,   // 캐싱
  createdAt: Date
}
```

### 4.3 Comment
```javascript
{
  _id: ObjectId,
  video: ObjectId,        // ref: Video
  author: ObjectId,       // ref: User
  content: String,
  parentComment: ObjectId, // null이면 최상위 댓글, ref: Comment
  depth: Number,          // 트리 깊이 (0부터 시작)
  likes: Number,
  dislikes: Number,
  createdAt: Date
}
```

### 4.4 Subscription
```javascript
{
  _id: ObjectId,
  subscriber: ObjectId,   // ref: User (구독하는 사람)
  channel: ObjectId,      // ref: User (구독 대상)
  createdAt: Date
}
// compound unique index: { subscriber, channel }
```

### 4.5 Like (영상 + 댓글 통합)
```javascript
{
  _id: ObjectId,
  user: ObjectId,         // ref: User
  targetType: String,     // 'video' | 'comment'
  targetId: ObjectId,     // ref: Video 또는 Comment
  type: String,           // 'like' | 'dislike'
  createdAt: Date
}
// compound unique index: { user, targetType, targetId }
```

---

## 5. API 엔드포인트

### 5.1 인증 (Auth)
| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/auth/register` | 회원가입 |
| POST | `/api/auth/login` | 로그인 (JWT 발급) |
| GET | `/api/auth/me` | 현재 로그인 사용자 정보 |

### 5.2 영상 (Video)
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/videos` | 영상 목록 조회 (페이지네이션, 카테고리 필터) |
| GET | `/api/videos/:id` | 영상 상세 조회 |
| POST | `/api/videos` | 영상 업로드 (multipart/form-data) |
| PUT | `/api/videos/:id` | 영상 정보 수정 |
| DELETE | `/api/videos/:id` | 영상 삭제 |
| GET | `/api/videos/:id/stream` | 영상 스트리밍 (Range Request) |

### 5.3 댓글 (Comment)
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/videos/:videoId/comments` | 댓글 목록 조회 (트리 구조) |
| POST | `/api/videos/:videoId/comments` | 댓글 작성 |
| POST | `/api/videos/:videoId/comments/:commentId/reply` | 대댓글 작성 |
| DELETE | `/api/comments/:id` | 댓글 삭제 |

### 5.4 좋아요 (Like)
| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/likes` | 좋아요 / 싫어요 토글 |
| GET | `/api/likes/status` | 현재 사용자의 좋아요 상태 조회 |

### 5.5 구독 (Subscription)
| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/subscriptions/:channelId` | 구독 / 구독 해지 토글 |
| GET | `/api/subscriptions/:channelId/status` | 구독 상태 조회 |
| GET | `/api/subscriptions/my` | 내 구독 채널 목록 |

---

## 6. 페이지 구조 (Frontend Routes)

| 경로 | 페이지 | 접근 권한 |
|------|--------|-----------|
| `/` | 메인 페이지 (영상 목록) | 전체 |
| `/login` | 로그인 | 비로그인 |
| `/register` | 회원가입 | 비로그인 |
| `/upload` | 영상 업로드 | 로그인 |
| `/watch/:videoId` | 영상 상세 (재생) | 전체 (상호작용은 로그인) |

---

## 7. 프로젝트 폴더 구조

```
youtubeVide/
├── client/                     # React (Vite) 프론트엔드
│   ├── public/
│   ├── src/
│   │   ├── components/         # 재사용 컴포넌트
│   │   │   ├── Header.jsx
│   │   │   ├── VideoCard.jsx
│   │   │   ├── VideoPlayer.jsx
│   │   │   ├── CommentSection.jsx
│   │   │   ├── CommentItem.jsx
│   │   │   └── SubscribeButton.jsx
│   │   ├── pages/
│   │   │   ├── MainPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── UploadPage.jsx
│   │   │   └── WatchPage.jsx
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── assets/             # 정적 리소스 (이미지, 아이콘 등)
│   │   ├── api/
│   │   │   └── axios.js        # Axios 인스턴스 설정
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── server/                     # Express.js 백엔드
│   ├── models/
│   │   ├── User.js
│   │   ├── Video.js
│   │   ├── Comment.js
│   │   ├── Subscription.js
│   │   └── Like.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── videos.js
│   │   ├── comments.js
│   │   ├── likes.js
│   │   └── subscriptions.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── videoController.js
│   │   ├── commentController.js
│   │   ├── likeController.js
│   │   └── subscriptionController.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── videoService.js
│   │   ├── commentService.js
│   │   ├── likeService.js
│   │   └── subscriptionService.js
│   ├── middleware/
│   │   └── auth.js             # JWT 인증 미들웨어
│   ├── uploads/                # 업로드 파일 저장 디렉토리
│   │   ├── videos/
│   │   └── thumbnails/
│   ├── utils/
│   │   └── thumbnail.js        # ffmpeg 썸네일 생성 유틸
│   ├── server.js
│   ├── .env
│   └── package.json
└── PRD.md
```

---

## 8. 핵심 구현 사항 정리

| 기능 | 핵심 기술 |
|------|-----------|
| 인증 | JWT + bcrypt |
| 파일 업로드 | multer (multipart/form-data) |
| 썸네일 자동 생성 | ffmpeg (fluent-ffmpeg) |
| 영상 스트리밍 | HTTP Range Request (206 Partial Content) |
| 댓글 트리 구조 | parentComment 참조 + 재귀 렌더링 |
| 좋아요 토글 | compound unique index + upsert |
| 구독 처리 | 본인 채널 구독 불가 서버 검증 |
| 반응형 UI | TailwindCSS 반응형 클래스 |
| 애니메이션 | Framer Motion (페이지 전환, 카드 인터랙션, 버튼 피드백) |

---

## 9. 애니메이션 상세 (Framer Motion)

| 위치 | 효과 | 구현 방식 |
|------|------|-----------|
| 페이지 전환 | fade + slide 전환 | `AnimatePresence` + `motion.div` |
| 메인 페이지 영상 카드 | stagger fade-in 로딩 | `variants` + `staggerChildren` |
| 영상 카드 hover | scale-up + 그림자 강조 | `whileHover={{ scale: 1.03 }}` |
| 좋아요/싫어요 버튼 | 아이콘 pop 효과 | `whileTap={{ scale: 1.3 }}` |
| 구독 버튼 | 배경색 전환 + bounce | `animate` + `spring` transition |
| 댓글 등록 | slide-down + fade-in | `initial/animate` + `AnimatePresence` |
| 대댓글 펼침/접힘 | height 자연스럽게 전환 | `AnimatePresence` + `layout` |
| 업로드 진행률 | 프로그레스 바 fill | `motion.div` width animate |
| 업로드 완료 | 체크 아이콘 pop-in | `scale: [0, 1.2, 1]` keyframes |
| 폼 에러 | 입력 필드 shake | `x: [0, -10, 10, 0]` |

---

## 10. 비기능 요구사항

- **보안**: 비밀번호 해싱, JWT 만료 설정, 파일 업로드 타입 검증
- **성능**: 영상 목록 페이지네이션, 좋아요/구독자 수 캐싱
- **UX**: 업로드 진행률 표시, 로딩 스피너, 에러 토스트 메시지, Framer Motion 인터랙션 피드백
- **반응형**: 데스크톱 / 태블릿 / 모바일 대응

---

## 11. 백엔드 아키텍처 패턴

```
요청 흐름: Client → Route → Controller → Service → Model → DB

- Route:      경로 정의 + 미들웨어 연결
- Controller: 요청/응답 처리 (req, res 핸들링)
- Service:    비즈니스 로직 (DB 쿼리, 데이터 가공)
- Model:      MongoDB 스키마 정의 (Mongoose)
```

이 구조를 통해 관심사를 분리하고, 각 레이어의 책임을 명확히 한다.
