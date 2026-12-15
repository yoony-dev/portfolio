# UniKong · 주식 모의투자

[웹 데모 열기](https://yoon-market-desk.hale-cedar-8895.chatgpt.site)

국내·미국 주식의 차트를 탐색하고 가상 자금으로 매매를 연습하는 웹 앱입니다. 현재 웹 데모는 생성한 시세와 수급 데이터를 사용합니다. 방문자는 하나의 모의 계좌를 공유합니다. 실제 주문 전송이나 증권계좌 조회 기능은 없습니다.

- 차트 확대·축소와 좌우 이동, 분봉부터 연봉까지 11개 주기
- 관심종목과 보유종목, 투자자별 수급, 거래 내역
- React, TypeScript, Vinext, Cloudflare Workers와 D1

## 로컬 실행

Node.js 22.13 이상과 npm을 설치하고 이 README가 있는 폴더에서 실행합니다. 첫 실행 시 빌드한 다음 로컬 DB에 테이블을 한 번만 생성합니다.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_glamorous_madrox.sql
npm run dev
```

## 한투 시세 조회 점검

Python 3.10 이상에서 별도로 실행합니다. 웹 앱과의 연결은 아직 준비 중입니다.

```sh
python unikong_kis.py --test
python unikong_kis.py 005930
```

첫 명령은 네트워크 없이 검증합니다. 두 번째 명령은 한투 모의투자용 앱 키와 시크릿을 개인 터미널에서 입력받아 삼성전자 현재가를 한 번 조회합니다. 인증 정보는 저장소에 올리지 마세요.
