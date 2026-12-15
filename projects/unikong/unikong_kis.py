"""UniKong 한투 모의투자 시세 연결 점검 (Python 3.10 이상, 외부 패키지 없음)
Windows PowerShell에서 파일이 있는 폴더로 이동한 뒤 실행하세요.
  py unikong_kis.py --test       오프라인 테스트
  py unikong_kis.py 005930       삼성전자 현재가 한 번 조회
키는 한투 모의투자 전용으로 발급받아 본인 터미널에서만 입력하세요.
입력값은 화면에 표시하거나 파일에 저장하지 않습니다.
"""
import argparse
import getpass
import json
import re
import sys
import time
import urllib.request as http
from urllib.parse import urlencode

BASE = 'https://openapivts.koreainvestment.com:29443'
AUTH = BASE + '/oauth2/tokenP'
QUOTE = BASE + '/uapi/domestic-stock/v1/quotations/inquire-price'


class NoRedirect(http.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def send(request):
    with http.build_opener(NoRedirect()).open(request, timeout=10) as response:
        return json.load(response)


class PaperQuotes:
    def __init__(self, key, secret, transport=send):
        if not key or not secret:
            raise ValueError('모의투자 키가 필요합니다.')
        self.key, self.secret, self.transport = key, secret, transport
        self.expires = 0

    def quote(self, code):
        if not re.fullmatch('[0-9]{6}', code):
            raise ValueError('종목코드를 확인하세요.')
        now = time.monotonic()
        if now >= self.expires:
            payload = dict(grant_type='client_credentials', appkey=self.key, appsecret=self.secret)
            auth = self.transport(http.Request(AUTH, json.dumps(payload).encode(),
                                  {'Content-Type': 'application/json'}))
            if not auth.get('access_token'):
                raise RuntimeError('인증 실패')
            self.token = auth['access_token']
            self.expires = now + max(0, int(auth.get('expires_in', 0)) - 60)
        params = urlencode(dict(FID_COND_MRKT_DIV_CODE='J', FID_INPUT_ISCD=code))
        headers = dict(authorization='Bearer ' + self.token, appkey=self.key,
                       appsecret=self.secret, tr_id='FHKST01010100', custtype='P')
        result = self.transport(http.Request(QUOTE + '?' + params, headers=headers))
        if result.get('rt_cd') != '0':
            raise RuntimeError('시세 조회 실패')
        price = int(result['output']['stck_prpr'])
        if price <= 0:
            raise ValueError('유효한 가격 없음')
        return price


def test():
    calls = []
    def fake(req):
        calls.append((req.get_method(), req.full_url))
        if req.full_url == AUTH:
            return dict(access_token='fake', expires_in=3600)
        return dict(rt_cd='0', output=dict(stck_prpr='71000'))
    q = PaperQuotes('demo', 'demo', fake)
    for _ in range(2):
        assert q.quote('005930') == 71000
    try:
        q.quote('005930&x=1')
    except ValueError:
        pass
    else:
        raise AssertionError()
    assert calls == [('POST', AUTH)] + [('GET', QUOTE + '?FID_COND_MRKT_DIV_CODE=J&FID_INPUT_ISCD=005930')] * 2
    assert BASE == 'https://openapivts.koreainvestment.com:29443'
    q.transport = lambda req: dict(rt_cd='1')
    try:
        q.quote('005930')
    except RuntimeError:
        print('오프라인 테스트 통과')
    else:
        raise AssertionError()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--test', action='store_true')
    parser.add_argument('code', nargs='?', default='005930')
    args = parser.parse_args()
    if args.test:
        test()
    elif not sys.stdin.isatty():
        sys.exit('개인 터미널에서 직접 실행하세요.')
    else:
        try:
            client = PaperQuotes(getpass.getpass('KIS Paper App Key: ').strip(),
                                 getpass.getpass('KIS Paper App Secret: ').strip())
            print(f'{args.code} 모의서버 조회 가격 {client.quote(args.code):,}원')
        except Exception:
            sys.exit('조회 실패. 모의투자 키, 종목코드, 네트워크와 토큰 발급 제한을 확인하세요.')
