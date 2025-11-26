# CaravanShare (MVP)

CaravanShare는 호스트가 카라반을 등록하고 게스트가 예약할 수 있는 P2P 카라반 공유 플랫폼입니다. 이 프로젝트는 React, Node.js, SQLite를 사용하여 구현된 풀스택 애플리케이션 데모입니다.

## ✨ 주요 기능 (Key Features)

### 1. 사용자 (User)
*   **회원가입 및 로그인**: JWT 기반 인증 및 PortOne 본인인증 연동.
*   **마이페이지**: 프로필 수정 (이메일, 전화번호, 비밀번호 변경).
*   **본인 인증**: 회원가입 시 휴대폰 본인 인증 필수.

### 2. 카라반 (Caravan)
*   **검색 및 필터**: 지역 및 날짜 기반 카라반 검색.
*   **상세 정보**: 카라반 이미지 갤러리(모달), 편의시설, 위치 정보 확인.
*   **호스트 기능**: 카라반 등록 및 수정 관리.

### 3. 예약 및 결제 (Booking & Payment)
*   **실시간 예약**: PortOne 결제 시스템 연동을 통한 실시간 예약 결제.
*   **예약 관리**: '내 여행' 탭에서 예약 상태 및 상세 내역 확인.
*   **연락처 교환**: 예약 확정 시 호스트와 게스트 간 이메일로 연락처 자동 교환.

### 4. 커뮤니티 및 리뷰 (Community)
*   **리뷰 시스템**: 이용 완료 후 별점 및 후기 작성.
*   **공지사항**: 관리자가 작성한 중요 공지사항 확인.

### 5. 관리자 (Admin)
*   **대시보드**: 전체 사용자, 카라반, 예약 현황 통계 확인.
*   **공지사항 관리**: 공지사항 작성, 수정, 삭제 기능.

---

## 🚀 기술 스택 (Tech Stack)

### 프론트엔드 (Client)
- **Core**: React 18, TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v3
- **Routing**: React Router DOM
- **State Management**: Context API
- **Payment/Auth**: PortOne SDK

### 백엔드 (Server)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite
- **ORM**: Prisma
- **Auth**: JWT & bcryptjs
- **Security**: CORS, Input Validation

---

## 🛠️ 시작하기 (Getting Started)

로컬 환경에서 프로젝트를 설정하고 실행하려면 다음 단계를 따르세요.

### 사전 요구사항
- Node.js (v18 이상)
- npm (v9 이상)

### 1. 저장소 복제 (Clone)
```bash
git clone https://github.com/korra0315/wep_caraban.git
cd wep_caraban
```

### 2. 백엔드 설정 (Server)
백엔드는 3000번 포트에서 실행되며 SQLite 데이터베이스를 사용합니다.

```bash
# server 디렉토리로 이동
cd server

# 의존성 설치
npm install

# 환경 변수 설정 (.env 파일 생성)
echo "DATABASE_URL=\"file:./dev.db\"" > .env
echo "JWT_SECRET=\"supersecretkey123\"" >> .env
echo "PORT=3000" >> .env

# 데이터베이스 초기화 및 시딩 (Prisma)
npx prisma generate
npx prisma db push
npx ts-node prisma/seed.ts  # 테스트 데이터 생성

# 서버 실행
npm run dev
```
*서버가 `http://localhost:3000`에서 실행됩니다.*

### 3. 프론트엔드 설정 (Client)
프론트엔드는 5173번 포트에서 실행되며 API 요청을 백엔드로 프록시합니다.

```bash
# 새로운 터미널에서 client 디렉토리로 이동
cd client

# 의존성 설치
npm install

# 프론트엔드 실행
npm run dev
```
*애플리케이션이 `http://localhost:5173`에서 실행됩니다.*

---

## 🧪 테스트 계정 정보

프로젝트 실행 후 다음 계정으로 로그인하여 기능을 테스트할 수 있습니다.

| 역할 | 이메일 | 비밀번호 | 비고 |
| :--- | :--- | :--- | :--- |
| **관리자 (Admin)** | `admin@example.com` | `password123` | 대시보드 접근, 공지사항 관리 |
| **호스트 (Host)** | `test1@example.com` | `password123` | 카라반 등록/수정 |
| **게스트 (Guest)** | `test2@example.com` | `password123` | 예약, 결제, 리뷰 작성 |

---

## 📂 프로젝트 구조 (Project Structure)

### 📦 전체 구조
```
wep_caraban/
├── client/                 # React 프론트엔드 애플리케이션
├── server/                 # Express 백엔드 서버
└── README.md               # 프로젝트 문서
```

### 🖥️ Client (`/client`)
프론트엔드는 React와 Vite로 구축되었습니다.

```
client/
├── src/
│   ├── components/         # 재사용 가능한 UI 컴포넌트
│   │   ├── Navbar.tsx      # 상단 네비게이션 바 (로그인 상태에 따라 메뉴 변경)
│   │   └── ImageModal.tsx  # 이미지 확대 보기를 위한 모달
│   ├── context/            # 전역 상태 관리
│   │   └── AuthContext.tsx # 사용자 로그인 상태 및 인증 로직 관리
│   ├── features/           # 기능별 컴포넌트 모음
│   │   ├── admin/          # 관리자 기능 (대시보드)
│   │   ├── auth/           # 인증 기능 (로그인, 회원가입)
│   │   ├── bookings/       # 예약 기능 (내 여행 목록)
│   │   ├── caravans/       # 카라반 기능 (목록, 상세, 등록/수정 폼)
│   │   ├── host/           # 호스트 기능 (호스트 대시보드)
│   │   └── users/          # 사용자 기능 (마이페이지)
│   ├── pages/              # 라우팅되는 주요 페이지
│   │   ├── Home.tsx        # 메인 페이지 (검색, 추천 카라반, 공지사항)
│   │   └── NoticeDetail.tsx # 공지사항 상세 페이지
│   ├── services/           # API 통신 로직
│   │   └── mockApi.ts      # 백엔드 API 호출을 담당하는 서비스 클래스
│   └── types/              # TypeScript 타입 정의 (User, Caravan, Booking 등)
└── ...
```

### ⚙️ Server (`/server`)
백엔드는 Node.js와 Express로 구축되었으며, Prisma를 통해 DB를 관리합니다.

```
server/
├── prisma/                 # 데이터베이스 관리
│   ├── schema.prisma       # DB 스키마 정의 (User, Caravan, Booking, Notice 모델)
│   └── seed.ts             # 초기 테스트 데이터 생성 스크립트
├── src/
│   ├── features/           # 기능별 API 라우트
│   │   ├── admin/          # 관리자용 통계 API
│   │   ├── auth/           # 인증 API (로그인, 회원가입, 프로필 수정)
│   │   ├── bookings/       # 예약 API (생성, 조회)
│   │   ├── caravans/       # 카라반 API (CRUD, 검색)
│   │   ├── notices/        # 공지사항 API
│   │   └── reviews/        # 리뷰 API
│   ├── middleware/         # 미들웨어
│   │   ├── auth.ts         # JWT 인증 미들웨어
│   │   └── upload.ts       # 파일 업로드 처리 (Multer)
│   ├── services/           # 비즈니스 로직
│   │   └── email.service.ts # 이메일 발송 서비스 (Mock)
│   ├── db.ts               # Prisma Client 인스턴스 (DB 연결)
│   └── index.ts            # 서버 진입점 (App 설정, 미들웨어 등록)
└── ...
```
