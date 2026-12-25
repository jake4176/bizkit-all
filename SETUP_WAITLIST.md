# 얼리버드 대기열 수집 연결 가이드 (무료 · 서버비 0원)

`app.js` 맨 위의 `WAITLIST_ENDPOINT`에 아래 둘 중 하나의 주소를 붙여넣고 `git push` 하면, 사용자가 입력한 신청 내역이 자동으로 쌓입니다.

## 방법 1. Formspree (가장 쉬움 · 1분)
1. [https://formspree.io](https://formspree.io) 무료 가입 → **New Form** 생성
2. 발급된 주소(`https://formspree.io/f/xxxxxxxx`)를 복사
3. `app.js` 3번째 줄에 붙여넣기:
   ```js
   const WAITLIST_ENDPOINT = "https://formspree.io/f/xxxxxxxx";
   ```
4. 신청이 들어올 때마다 내 이메일로 알림이 옵니다.

## 방법 2. Google Sheets (Apps Script)
1. 새 구글 시트 생성 → `확장 프로그램` → `Apps Script`
2. 아래 코드 붙여넣기 후 **배포 → 웹 앱(모든 사용자 액세스)** 선택:
   ```js
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
     const data = JSON.parse(e.postData.contents);
     sheet.appendRow([new Date(), data.plan, data.ind, data.contact, data.pain]);
     return ContentService.createTextOutput(JSON.stringify({ ok: true }))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
3. 발급된 웹 앱 URL을 `WAITLIST_ENDPOINT`에 붙여넣기.
