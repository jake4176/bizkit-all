# BizKit All — 결제 · 로그인 SaaS 전환 실행 계획

현재 단계: **수요 검증 중 (`https://jake4176.github.io/bizkit-all/` + Formspree `maejanka`)**

## 1단계: 전환 신호 기준
- Formspree 대기열에 실제 신청 **5~10건** 이상 쌓이거나,
- 특정 업종(예: 베이커리/전기/청소 등)에서 "직원 공유 · 로고 PDF 저장 · 클라우드 백업" 요청이 반복될 때 2단계로 진입합니다.

## 2단계: `connect-ai-developer`로 테스트 결제·로그인 MVP 구축
이 채팅창에 아래와 같이 요청하면 바로 스타터를 세팅할 수 있습니다:

```
BizKit All에 로그인과 Pro(월 9,900원)/Team(월 29,000원) 테스트 결제를 붙인 버전을 connect-ai-developer로 만들어 줘.
(결제: 토스페이먼츠/Polar/Stripe 테스트 모드, DB: Supabase/Neon/SQLite 중 선택)
```

## 3단계: 비공개 전환 & 도메인 연결
- 소스코드를 비공개(`private`)로 운영하고 싶을 때:
  - GitHub 저장소를 `private`로 전환 → **Cloudflare Pages** 또는 **Vercel 무료 플랜**에 연결
- 자체 도메인(예: `bizkitall.kr`) 연결 후 결제 심사를 거쳐 실결제 오픈

## 반드시 지킬 보안 원칙
- API 키·시크릿 키는 절대 GitHub/HTML에 올리지 않고 `.env`와 호스팅 환경변수에만 저장
- 결제 금액·구독 상태는 브라우저가 아닌 **서버(웹훅 검증)**에서 최종 확인
