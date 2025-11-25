# CaravanShare (MVP)

CaravanShare는 호스트가 카라반을 등록하고 게스트가 예약할 수 있는 P2P 카라반 공유 플랫폼입니다. 이 프로젝트는 React, Node.js, SQLite를 사용하여 구현된 풀스택 애플리케이션 데모입니다.

## 🚀 기술 스택 (Tech Stack)

### 프론트엔드 (Client)
- **Core**: React 18, TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v3
- **Routing**: React Router DOM
- **State Management**: Context API

### 백엔드 (Server)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite
- **ORM**: Prisma
- **Auth**: JWT & bcryptjs

## 🛠️ 시작하기 (Getting Started)

로컬 환경에서 프로젝트를 설정하고 실행하려면 다음 단계를 따르세요.

### 사전 요구사항
- Node.js (v18 이상)
- npm (v9 이상)

### 1. 저장소 복제 (Clone)
```bash
git clone https://github.com/YOUR_USERNAME/wep_caraban.git
cd wep_caraban
```

### 2. 백엔드 설정 (Server)
백엔드는 3000번 포트에서 실행되며 SQLite 데이터베이스를 사용합니다.

```bash
# server 디렉토리로 이동
cd server

# 의존성 설치
npm install

# 환경 변수 설정
# 아래 내용을 참고하여 .env 파일을 생성하세요:
echo "DATABASE_URL=\"file:./dev.db\"" > .env
echo "JWT_SECRET=\"supersecretkey123\"" >> .env
echo "PORT=3000" >> .env

# 데이터베이스 초기화 (Prisma)
npx prisma generate
npx prisma db push

# 서버 실행
npm run dev
```
*서버가 `http://localhost:3000`에서 실행됩니다.*

### 3. 프론트엔드 설정 (Client)
프론트엔드는 5173번 포트에서 실행되며 API 요청을 백엔드로 프록시합니다.

새로운 터미널 창을 열고 실행하세요:

```bash
# client 디렉토리로 이동
cd client

# 의존성 설치
npm install

# 프론트엔드 실행
npm run dev
```
*애플리케이션이 `http://localhost:5173`에서 실행됩니다.*

## 🧪 테스트 방법

제공되는 데모 계정을 사용하거나 직접 회원가입하여 테스트할 수 있습니다:

- **호스트 계정 (Host)**: 회원가입 시 역할을 'Host'로 선택하세요.
- **게스트 계정 (Guest)**: 회원가입 시 역할을 'Guest'로 선택하세요.

## 📂 프로젝트 구조

```
wep_caraban/
├── client/         # React 프론트엔드
│   ├── src/
│   └── ...
└── server/         # Express 백엔드
    ├── prisma/     # 데이터베이스 스키마
    ├── src/
    └── ...
```
