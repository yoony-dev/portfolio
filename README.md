# Yoony의 포트폴리오

[포트폴리오 열기](https://yoon-folio-workspace.hale-cedar-8895.chatgpt.site) · [변경 이력](CHANGELOG.md)

개인 프로젝트를 검색하고 각 서비스로 이동할 수 있는 반응형 웹 포트폴리오입니다.

| 프로젝트 | 주요 기능 |
| --- | --- |
| [유니콩](https://yoon-market-desk.hale-cedar-8895.chatgpt.site) | 가상 자금으로 주식 매수와 매도 연습 |
| [픽글](https://pickgle.hale-cedar-8895.chatgpt.site) | 상품 링크를 바탕으로 블로그 제목과 본문 초안 작성 |

루트에는 포트폴리오 웹사이트가 있고, [유니콩 소스와 실행 방법](projects/unikong/README.md)은 별도 폴더에 있습니다. 유니콩과 픽글은 각각 별도로 운영됩니다.

## 로컬 실행

Node.js 22.13.0 이상과 npm이 필요합니다.

```sh
git clone https://github.com/yoony-dev/portfolio.git
cd portfolio
npm ci
npm run dev
```

브라우저에서 [로컬 개발 서버](http://localhost:5173)를 엽니다. 터미널에 다른 포트가 표시되면 해당 주소를 사용하세요.

## 검사와 빌드

```sh
npx tsc --noEmit
npm run build
```

## 코드 구조

React 19, TypeScript, vinext, CSS로 구현했습니다.

| 파일 | 역할 |
| --- | --- |
| [app/page.tsx](app/page.tsx) | 프로젝트 검색, 즐겨찾기, 카드와 목록 전환, 상세 화면 |
| [lib/projects.ts](lib/projects.ts) | 기본 프로젝트 정보와 외부 링크 |
| [app/globals.css](app/globals.css) | 반응형 레이아웃과 라이트·다크 테마 |
| [app/CodeBackdrop.tsx](app/CodeBackdrop.tsx) | 코드 배경과 타이핑 효과 |

## 데이터와 배포

방문자가 편집한 프로젝트와 테마 설정은 해당 브라우저의 localStorage에 저장됩니다. 기본 프로젝트를 변경하려면 lib/projects.ts를 수정하고 다시 배포하세요. 기존 편집 기록이 있는 브라우저에서는 저장된 목록이 우선하므로 새 프로필이나 시크릿 창에서 기본 목록을 확인할 수 있습니다.

GitHub에 커밋해도 현재 운영 사이트는 자동으로 갱신되지 않습니다. 공개 소스에서 운영 사이트 식별자를 제외했습니다.
