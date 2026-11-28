# ide-portfolio-nextjs

VS Code 화면 구성을 따른 개인 포트폴리오 사이트

## 주요 기능

- **포트폴리오 화면**: 소개, 경력, 프로젝트, 교육 과정, 고정 GitHub 저장소 표시
- **GitHub 연동**: 사용자 정보, 저장소 정보, 커밋과 활동 내역 조회
- **PDF 생성**: 포트폴리오 페이지(`/portfolio`)를 A4 PDF로 저장

## 기술 스택

- [Next.js](https://nextjs.org/) 16(App Router)와 [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Puppeteer](https://pptr.dev/): PDF 생성
- [Vercel](https://vercel.com/): 배포
- [Tailwind CSS](https://tailwindcss.com/) 4, CSS Modules
- [Radix UI](https://www.radix-ui.com/)와 [Base UI](https://base-ui.com/)
- [pixelfx](https://github.com/patch-gg/pixelfx): 클릭 효과 이미지의 원본 라이브러리

## 로컬 실행

- Node.js 20.9 이상 ([Next.js 16 요구 버전](https://nextjs.org/docs/app/guides/upgrading/version-16))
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
| `NEXT_PUBLIC_NAME`     | 화면에 표시하는 이름                                       |   필수   |
| `NEXT_PUBLIC_NAME_ALT` | 메인 영역에 표시하는 보조 이름                             |   필수   |
| `NEXT_PUBLIC_EMAIL`    | 화면과 터미널 패널에 표시하는 연락처                       |   필수   |
| `NEXT_PUBLIC_PROD_URL` | 배포 도메인 URL                                            |   필수   |
| `GITHUB_TOKEN`         | GitHub API 인증 토큰                                       |   필수   |
| `BUILD_BYPASS_TOKEN`   | PDF 생성용 임의의 문자열(파일 생성용 페이지 header에 포함) | PDF 생성 |

- `GITHUB_TOKEN`: GitHub의 Settings > Developer settings > Personal access tokens에서 발급한다.
- `BUILD_BYPASS_TOKEN`: 예시로 `openssl rand -base64 32`를 실행한 결과를 지정할 수 있다.

## 배포 데이터

> 배포 데이터는 로컬이 아닌 별도의 저장 공간으로 이동 예정

빌드 전에 `data/prod` 폴더를 다음 순서로 생성한다.

1. 저장소 루트에서 `data/dev`를 복사한다.

```bash
# 배포 데이터 폴더 생성(macOS, Linux, Git Bash)
cp -r data/dev data/prod
```

2. `data/prod`의 JSON과 Markdown 파일을 배포 콘텐츠로 수정한다.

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

## 구조

```text
.
├── app/            # 라우트
├── apis/           # GitHub API 호출
├── components/     # 공용 UI와 레이아웃
├── constants/      # 환경변수 참조, 경로, 라벨
├── data/           # 콘텐츠 JSON과 Markdown(dev, prod)
├── features/       # 화면별 컴포넌트
├── scripts/        # 생성 스크립트
└── public/         # 정적 파일, 폰트, 생성된 PDF
```
