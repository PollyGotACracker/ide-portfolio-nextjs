# ide-portfolio-nextjs

VS Code 화면 구성을 따른 개인 포트폴리오 사이트

## 주요 기능

- **포트폴리오 화면**: 소개, 경력, 프로젝트, 교육 과정, 고정 GitHub 저장소 표시
- **페이지 검색**: 검색어를 입력하면 모든 페이지에서 제목 또는 본문과 일치하는 문자열 검색
- **GitHub 연동**: 사용자 정보, 저장소 정보, 커밋과 활동 내역 조회
- **PDF 생성**: 포트폴리오 페이지(`/portfolio`)를 A4 PDF로 저장

## 기술 스택

- [Next.js](https://nextjs.org/) 16(App Router)와 [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Puppeteer](https://pptr.dev/): PDF 생성과 [Crawlee](https://crawlee.dev/)의 페이지 수집
- [Vercel](https://vercel.com/): 배포
- [Tailwind CSS](https://tailwindcss.com/) 4, CSS Modules
- [Radix UI](https://www.radix-ui.com/)와 [Base UI](https://base-ui.com/)
- [pixelfx](https://github.com/patch-gg/pixelfx): 클릭 효과 이미지의 원본 라이브러리

## 로컬 실행

- Node.js 20.19 이상 ([Next.js 16 요구 버전](https://nextjs.org/docs/app/guides/upgrading/version-16))
- pnpm 9 이상

1. 저장소 루트에서 의존성을 설치한다.

```bash
# 의존성 설치
pnpm install
```

2. 저장소 루트에 `.env` 파일을 생성하고 [환경변수](#환경변수)를 입력한다.
3. 개발 서버를 실행한다.

```bash
# 개발 서버 실행
pnpm dev
```

4. 터미널에 표시된 주소로 접속한다.

## 환경변수

`.env.example`을 참고한다.

| **변수**               | **용도**                                                   | **필수** |
| ---------------------- | ---------------------------------------------------------- | :------: |
| `NEXT_PUBLIC_NAME`     | 메인 영역에 표시하는 이름                                  |   필수   |
| `NEXT_PUBLIC_EMAIL`    | 화면과 터미널 패널에 표시하는 연락처                       |   필수   |
| `NEXT_PUBLIC_PROD_URL` | 배포 도메인 URL                                            |   필수   |
| `NEXT_PUBLIC_BLOG_URL` | 외부 링크의 블로그 주소                                    |   필수   |
| `GITHUB_TOKEN`         | GitHub API 인증 토큰                                       |   필수   |
| `BUILD_BYPASS_TOKEN`   | PDF 생성용 임의의 문자열(파일 생성용 페이지 header에 포함) |   필수   |

- `GITHUB_TOKEN`: GitHub의 Settings > Developer settings > Personal access tokens에서 발급한다.
- `BUILD_BYPASS_TOKEN`: 예시로 `openssl rand -base64 32`를 실행한 결과를 지정할 수 있다.

## 개발

```bash
# 코드 검사
pnpm lint

# 운영 빌드
pnpm build

# 빌드 결과 실행
pnpm start
```

## PDF 생성

1. 운영 빌드를 실행한다.

```bash
# 운영 빌드
pnpm build
```

2. PDF를 생성한다.

```bash
# PDF 생성
pnpm pdf
```

3. `public/files/portfolio.pdf`가 생성되면 성공한 상태이다.

## 배포 데이터

운영 빌드는 `data/prod`를 사용하며, 비공개 데이터 저장소 `portfolio-content`를 복제해 관리한다.
개발 서버는 저장소에 포함된 샘플 데이터 `data/dev`를 사용한다.

| **커맨드**            | **동작**                                                           |
| --------------------- | ------------------------------------------------------------------ |
| `pnpm content:clone`  | 데이터 저장소를 복제한다.                                          |
| `pnpm content:status` | 현재 브랜치와 변경 파일을 표시한다.                                |
| `pnpm content:pull`   | 원격 변경 사항을 받는다. 브랜치가 갈라지면 병합하지 않고 중단한다. |
| `pnpm content:commit` | 모든 변경을 `Update portfolio content` 메시지로 커밋한다.          |
| `pnpm content:push`   | 커밋을 원격 저장소에 푸시한다.                                     |

또는 샘플 데이터를 복사해 게시할 내용으로 수정할 수 있다.
이 경우 `content:*` 명령은 사용하지 않는다.

```bash
cp -r data/dev data/prod
```

## 배포

[Vercel](https://vercel.com/) CLI(`vercel`)로 배포한다.

### 사전 준비

1. Vercel CLI를 설치한다.

```bash
# Vercel CLI 전역 설치
pnpm add -g vercel
```

2. Vercel 계정에 로그인한다.

```bash
# 브라우저 인증으로 로그인
vercel login
```

3. 저장소 루트를 Vercel 프로젝트에 연결한다. 기존 프로젝트를 선택하거나 새 프로젝트를 생성한다.  
   자세한 옵션은 [프로젝트 연결](https://vercel.com/docs/cli/project-linking) 문서를 따른다.

```bash
# 로컬 폴더와 Vercel 프로젝트 연결
vercel link
```

4. Vercel 대시보드의 프로젝트 Settings > Environment Variables에 [환경변수](#환경변수)의 변수를 등록한다.

### 배포 실행

- 운영 배포

```bash
# 운영 배포
pnpm deploy
```

- 미리보기 배포

```bash
# 미리보기 배포
pnpm deploy:dev
```
