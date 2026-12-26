# 반찬요일 (시제품)

직접 만든 냉장 반찬을 받을 날을 골라 주문하는 앱. 같은 코드로 웹, Android, iPhone 앱을 만든다.
메뉴, 가격, 원산지, 생산 한도는 예시이며 결제와 서버는 아직 없다. 주문은 기기 안에만 저장된다.

- `npm install` 후 `npm run web`: 웹으로 실행
- `npm test`, `npm run typecheck`: 주문 규칙 테스트, 타입 검사
- `npm run page`: 웹 버전을 `dist/page.html` 파일 하나로 만들기

메뉴는 `src/menu.ts`, 발송 요일과 마감 시각은 `src/schedule.ts`, 배송비와 최소 주문은 `src/shop.ts`에서 바꾼다.
스토어에 올리기 전에 `app.json`의 `com.example.banchan`을 실제 앱 식별자로 바꿔야 한다. 출시 후에는 바꿀 수 없다.
