# YouTube 클론 코딩 - 단계별 프롬프트

> PRD.md를 기반으로 클로드 코드에 순서대로 입력할 프롬프트입니다.
> 각 단계가 완료된 후 다음 단계를 진행하세요.

---

## 1단계: 프로젝트 초기 세팅 + 회원가입/로그인

```
PRD.md를 참고해서 프로젝트 초기 세팅과 회원가입/로그인 기능을 구현해 줘.

[프로젝트 초기 세팅]
1. 모노레포 구조로 client/와 server/ 폴더를 생성해 줘.
2. client: React + Vite로 초기화하고, TailwindCSS와 Framer Motion을 설치 및 설정해 줘.
   - react-router-dom, axios도 설치해 줘.
3. server: Express.js로 초기화하고, mongoose, bcryptjs, jsonwebtoken, dotenv, cors, multer를 설치해 줘.
   - server/.env 파일에 MONGODB_URI, JWT_SECRET, PORT=5000을 만들어 줘 (값은 placeholder로).
4. PRD.md 7번 섹션의 폴더 구조대로 디렉토리를 생성해 줘.
5. server/server.js에 Express 기본 설정 (cors, json파싱, MongoDB 연결, 라우트 연결)을 작성해 줘.
6. client/vite.config.js에 프록시 설정 (/api → http://localhost:5000)을 추가해 줘.

[회원가입/로그인 기능]
1. server: PRD 4.1 User 모델을 Mongoose 스키마로 작성해 줘.
2. server: authController.js + authService.js에 회원가입(register), 로그인(login), 내 정보 조회(getMe) 로직을 구현해 줘.
   - 회원가입: 이메일 중복 체크, bcrypt 해싱, JWT 발급
   - 로그인: 이메일/비밀번호 확인, JWT 발급
   - getMe: JWT 토큰으로 현재 사용자 정보 반환
3. server: middleware/auth.js에 JWT 인증 미들웨어를 작성해 줘.
4. server: routes/auth.js에 POST /api/auth/register, POST /api/auth/login, GET /api/auth/me 라우트를 연결해 줘.
5. client: contexts/AuthContext.jsx에 로그인 상태 관리 (토큰 저장/삭제, 사용자 정보, 로그인/로그아웃 함수)를 구현해 줘.
6. client: api/axios.js에 baseURL 설정 + JWT 토큰 자동 헤더 인터셉터를 작성해 줘.
7. client: pages/RegisterPage.jsx - 회원가입 폼 (이메일, 닉네임, 비밀번호, 비밀번호 확인, 프로필 이미지) + 유효성 검증 + Framer Motion fade-in/shake 애니메이션
8. client: pages/LoginPage.jsx - 로그인 폼 + 로그인 성공 시 메인으로 리다이렉트
9. client: components/Header.jsx - 상단 네비게이션 바 (로고, 로그인/로그아웃 버튼, 로그인 시 프로필 표시)
10. client: App.jsx에 react-router-dom으로 라우팅 설정 (/, /login, /register) + AuthContext Provider 감싸기

YouTube 느낌의 다크 테마 디자인으로 만들어 줘 (배경: #0f0f0f, 카드: #272727, 강조색: 빨간색 #ff0000).
```

---

## 2단계: 메인 페이지 + 영상 업로드

```
PRD.md를 참고해서 메인 페이지(영상 목록)와 영상 업로드 기능을 구현해 줘.
1단계에서 만든 코드 위에 이어서 작업해 줘.

[영상 업로드 - Backend]
1. server: PRD 4.2 Video 모델을 Mongoose 스키마로 작성해 줘.
2. server: multer 설정 - 영상 파일은 uploads/videos/, 썸네일은 uploads/thumbnails/에 저장.
   - 파일 크기 500MB 제한, mp4/webm/avi만 허용.
3. server: utils/thumbnail.js - fluent-ffmpeg을 사용해서 업로드된 영상의 25%, 50%, 75% 지점에서 썸네일 3장 자동 추출하는 함수를 만들어 줘.
4. server: videoController.js + videoService.js에 다음 기능 구현:
   - 영상 업로드 (POST /api/videos): 파일 저장 → 썸네일 자동 생성 → 메타데이터 DB 저장
   - 영상 목록 조회 (GET /api/videos): 페이지네이션 + 카테고리 필터 + uploader populate
   - 영상 상세 조회 (GET /api/videos/:id): 조회수 +1 + uploader populate
   - 영상 스트리밍 (GET /api/videos/:id/stream): HTTP Range Request (206 Partial Content) 지원
5. server: routes/videos.js에 라우트 연결 (업로드는 인증 필요, 조회는 공개).
6. server: uploads/ 디렉토리에서 정적 파일 서빙 설정 (express.static).

[영상 업로드 - Frontend]
7. client: pages/UploadPage.jsx 구현:
   - 드래그 앤 드롭 영역 + 파일 선택 버튼
   - 업로드 진행률 프로그레스 바 (axios onUploadProgress)
   - 썸네일 3장 미리보기 + 선택 UI (또는 커스텀 썸네일 업로드)
   - 메타데이터 입력 폼: 제목, 설명, 카테고리 드롭다운, 공개 범위 라디오, 태그 입력
   - Framer Motion: 드래그 영역 활성화 시 border pulse, 완료 시 체크 아이콘 pop-in, 프로그레스 바 fill 애니메이션
   - 업로드 완료 시 해당 영상 상세 페이지로 이동

[메인 페이지 - Frontend]
8. client: components/VideoCard.jsx - 썸네일 + 제목 + 채널명 + 조회수 + 상대시간 표시하는 카드 컴포넌트
9. client: pages/MainPage.jsx 구현:
   - 상단에 카테고리 필터 탭 (전체, 음악, 게임, 교육, 엔터테인먼트, 스포츠, 기타)
   - 영상 카드 그리드 레이아웃 (반응형: 모바일 1열, 태블릿 2열, 데스크톱 3~4열)
   - 무한 스크롤 또는 "더보기" 버튼 페이지네이션
   - Framer Motion: 카드 stagger fade-in 로딩, 카드 hover 시 scale(1.03) + 그림자 효과
   - 로그인 상태일 때 헤더에 영상 업로드 버튼(+) 표시
10. client: App.jsx에 /upload 라우트 추가 (로그인 사용자만 접근 가능하도록 보호).
```

---

## 3단계: 영상 상세 페이지 (플레이어 + 구독 + 좋아요)

```
PRD.md를 참고해서 영상 상세 페이지의 비디오 플레이어, 구독, 좋아요/싫어요 기능을 구현해 줘.
기존 코드 위에 이어서 작업해 줘.

[구독 기능 - Backend]
1. server: PRD 4.4 Subscription 모델 작성 (compound unique index: subscriber + channel).
2. server: subscriptionController.js + subscriptionService.js 구현:
   - 구독/해지 토글 (POST /api/subscriptions/:channelId): 본인 채널 구독 불가 검증 포함
   - 구독 상태 조회 (GET /api/subscriptions/:channelId/status)
   - 구독 시 해당 채널 User의 subscribers 카운트 업데이트
3. server: routes/subscriptions.js 라우트 연결.

[좋아요/싫어요 - Backend]
4. server: PRD 4.5 Like 모델 작성 (compound unique index: user + targetType + targetId).
5. server: likeController.js + likeService.js 구현:
   - 좋아요/싫어요 토글 (POST /api/likes): body에 { targetType, targetId, type } 받기
     - 같은 type 다시 누르면 해제, 반대 type 누르면 전환
     - Video 또는 Comment의 likes/dislikes 카운트 동기화
   - 좋아요 상태 조회 (GET /api/likes/status?targetType=&targetId=)
6. server: routes/likes.js 라우트 연결.

[영상 상세 페이지 - Frontend]
7. client: components/VideoPlayer.jsx - HTML5 video 기반 커스텀 플레이어:
   - 재생/일시정지, 볼륨 조절, 전체화면, 시크바, 재생 속도 조절 (0.5x~2x)
   - src에 /api/videos/:id/stream 연결 (스트리밍)
   - 플레이어 컨트롤 hover 시 표시/숨김

8. client: components/SubscribeButton.jsx:
   - 구독 상태에 따라 "구독" / "구독중" 텍스트 전환
   - 본인 채널이면 버튼 숨김
   - 비로그인 시 클릭하면 로그인 페이지로 이동
   - Framer Motion: 클릭 시 배경색 전환 + scale bounce

9. client: pages/WatchPage.jsx 구현:
   - 상단: VideoPlayer 컴포넌트
   - 영상 정보 영역: 제목, 조회수, 업로드 일시
   - 좋아요/싫어요 버튼 (좋아요 수만 표시) + Framer Motion pop 효과
   - 업로더 프로필: 프로필 이미지 + 닉네임 + 구독자 수 + SubscribeButton
   - 영상 설명: "더보기" / "접기" 토글
   - 비로그인 시 좋아요/구독 클릭하면 로그인 페이지로 안내

10. client: App.jsx에 /watch/:videoId 라우트 추가.
```

---

## 4단계: 댓글 + 대댓글 (트리 구조)

```
PRD.md를 참고해서 댓글 기능을 구현해 줘. 대댓글 트리 구조 렌더링이 핵심이야.
기존 코드 위에 이어서 작업해 줘.

[댓글 - Backend]
1. server: PRD 4.3 Comment 모델 작성 (parentComment: null이면 최상위 댓글, depth 필드 포함).
2. server: commentController.js + commentService.js 구현:
   - 댓글 목록 조회 (GET /api/videos/:videoId/comments):
     - 최상위 댓글(parentComment: null)을 최신순으로 조회
     - 각 댓글의 대댓글을 재귀적으로 populate하거나, 전체를 가져와서 트리 구조로 조립
     - author 정보 populate (닉네임, 프로필 이미지)
   - 댓글 작성 (POST /api/videos/:videoId/comments): 인증 필요, Video의 commentCount 증가
   - 대댓글 작성 (POST /api/videos/:videoId/comments/:commentId/reply):
     - parentComment에 부모 댓글 ID 설정
     - depth = 부모 댓글의 depth + 1 (최대 5단계 제한)
   - 댓글 삭제 (DELETE /api/comments/:id): 본인 댓글만 삭제 가능
3. server: routes/comments.js 라우트 연결.

[댓글 - Frontend]
4. client: components/CommentItem.jsx - 단일 댓글 컴포넌트 (재귀적으로 사용):
   - 표시: 프로필 이미지, 닉네임, 상대 시간, 댓글 내용
   - 좋아요/싫어요 버튼 (기존 Like API 활용, targetType: 'comment')
   - "답글" 버튼 클릭 시 대댓글 입력 폼 토글
   - 대댓글이 있으면 "답글 N개 보기" / "답글 접기" 토글 버튼
   - 자식 댓글(replies)을 depth에 따라 왼쪽 들여쓰기(padding-left)로 렌더링
   - depth가 깊어질수록 들여쓰기 증가 (최대 5단계)
   - CommentItem 안에서 자식 replies를 다시 CommentItem으로 재귀 렌더링

5. client: components/CommentSection.jsx - 댓글 영역 전체:
   - 상단: 댓글 수 표시 + 댓글 입력 폼 (프로필 이미지 + 텍스트 입력 + 등록 버튼)
   - 하단: CommentItem 리스트 (트리 구조)
   - 비로그인 시 입력 폼 대신 "로그인 후 댓글을 작성할 수 있습니다" 안내
   - Framer Motion: 새 댓글 등록 시 slide-down + fade-in (AnimatePresence), 대댓글 펼침/접힘 시 height animate

6. client: WatchPage.jsx에 CommentSection 컴포넌트 추가 (영상 정보 아래).
```

---

## 5단계: 최종 마무리 + 통합 테스트

```
PRD.md를 참고해서 전체 프로젝트를 마무리해 줘.

[UI/UX 다듬기]
1. 페이지 전환 애니메이션: App.jsx에서 AnimatePresence + motion.div로 라우트 전환 시 fade+slide 효과 적용.
2. Header 개선:
   - 로고 클릭 시 메인으로 이동
   - 로그인 시: 프로필 이미지 + 업로드 버튼(카메라 아이콘) 표시
   - 비로그인 시: 로그인 버튼 표시
3. 로딩 상태: 영상 목록 로딩 중 스켈레톤 UI 또는 로딩 스피너 표시.
4. 에러 처리: API 실패 시 토스트 메시지로 사용자에게 알림 (예: react-hot-toast).
5. 빈 상태 처리: 영상이 없을 때, 댓글이 없을 때 안내 메시지 표시.

[보호 라우트]
6. 로그인이 필요한 페이지 (/upload)에 접근 시 로그인 페이지로 리다이렉트하는 ProtectedRoute 컴포넌트를 만들어 줘.

[반응형 디자인 점검]
7. 모바일 (< 640px): 영상 카드 1열, 영상 상세 페이지 세로 레이아웃.
8. 태블릿 (640px ~ 1024px): 영상 카드 2열.
9. 데스크톱 (> 1024px): 영상 카드 3~4열.

[최종 점검]
10. 모든 페이지에서 다크 테마가 일관되게 적용되었는지 확인.
11. 비로그인 상태에서 좋아요/구독/댓글 작성 시 로그인 안내가 뜨는지 확인.
12. server/.env.example 파일 생성 (실제 값 없이 키만 명시).
13. client/와 server/ 각각의 package.json에 dev 스크립트가 정상 동작하는지 확인.
```

---

## 실행 방법 (각 단계 완료 후)

```bash
# 서버 실행
cd server
npm install
npm run dev

# 클라이언트 실행 (새 터미널)
cd client
npm install
npm run dev
```

## 참고 사항
- 각 단계의 프롬프트를 복사해서 클로드 코드에 그대로 붙여넣기 하세요.
- 각 단계 완료 후 서버/클라이언트를 실행하여 동작을 확인한 뒤 다음 단계로 넘어가세요.
- MongoDB Atlas 연결 문자열은 server/.env의 MONGODB_URI에 본인의 값을 넣어야 합니다.
- ffmpeg은 시스템에 별도 설치가 필요합니다 (썸네일 자동 생성 기능용).
