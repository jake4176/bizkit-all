// Waitlist endpoint config (Formspree: https://formspree.io/f/xxxx or Google Apps Script URL)
// Leave empty to save locally + export CSV only.
const WAITLIST_ENDPOINT = "https://formspree.io/f/maejanka";

const fmt = (n) => Math.round(n).toLocaleString("ko-KR");
const toastEl = document.getElementById("toast");
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove("show"), 2000);
}

const INDUSTRIES = {
  bakery: {
    name: "베이커리 · 카페",
    specialTab: "레시피 배수 (베이커스 %)",
    specialTitle: "베이커스 % 레시피 배수 계산기",
    specialDesc: "기준 밀가루 중량(g)만 바꾸면 물·버터·설탕·소금·이스트가 즉시 환산됩니다.",
    specialView: "sp-bakery",
    margin: { cost: 1800, pack: 350, fee: 3.5, price: 4800 },
    bep: { fixed: 4500000, price: 8500, varRate: 38, days: 25 },
    company: "OO베이커리",
    site: "행사 답례품 단체 주문",
    quote: [
      { name: "소금빵", spec: "개별 포장", qty: 50, price: 3200 },
      { name: "구움과자 세트", spec: "4구 박스", qty: 20, price: 12000 },
      { name: "드립커피 케이터링", spec: "보온 디스펜서", qty: 2, price: 45000 }
    ],
    checkTitle: "베이커리 · 카페 오픈/위생 체크리스트",
    checks: [
      { t: "오븐·발효기·에스프레소 머신 예열 확인", d: "온도·압력 정상 도달 여부 점검" },
      { t: "냉장·냉동고 온도 및 선입선출 점검", d: "유통기한 임박 재료 우선 사용 표시" },
      { t: "알레르기 유발 원재료 표시 확인", d: "밀·우유·달걀·견과류 안내표 확인" },
      { t: "포장재·쇼핑백·냅킨 재고 확인", d: "피크타임 부족 여부 사전 체크" },
      { t: "POS·배달앱·카드단말기 정상 작동 확인", d: "품절 메뉴 반영 여부 포함" },
      { t: "매장 조도·음악·청결 최종 점검", d: "진열장 유리·화장실·입구 확인" }
    ]
  },
  electric: {
    name: "전기 · 조명 · 설비",
    specialTab: "전력 · SMPS 계산",
    specialTitle: "전력(250V vs 220V) · SMPS 용량 계산기",
    specialDesc: "소켓·부속 정격과 국내 실사용 최대 한도, 라인조명 SMPS 권장 용량을 계산합니다.",
    specialView: "sp-electric",
    margin: { cost: 12000, pack: 1500, fee: 3, price: 29000 },
    bep: { fixed: 3800000, price: 180000, varRate: 45, days: 22 },
    company: "OO전기·조명",
    site: "거실·주방 조명 교체",
    quote: [
      { name: "LED 매입등", spec: "3인치 3000K", qty: 6, price: 12000 },
      { name: "라인조명 + SMPS 세트", spec: "24V 5m", qty: 1, price: 65000 },
      { name: "설치 인건비", spec: "기본 1식", qty: 1, price: 150000 }
    ],
    checkTitle: "전기 · 조명 작업 전 안전 체크리스트",
    checks: [
      { t: "작업 전 분전반 차단기 OFF", d: "해당 회로 차단 및 재투입 방지 확인" },
      { t: "검전기로 무전압 상태 확인", d: "육안 확인만으로 작업 금지" },
      { t: "절연장갑·절연 공구 착용", d: "젖은 손·맨손 작업 금지" },
      { t: "소켓·등기구·어댑터 정격 표시 확인", d: "표기값보다 허용전력 표시 우선" },
      { t: "변색·녹음·타는 냄새 점검", d: "이상 흔적 시 즉시 사용 중지 및 교체" },
      { t: "점등 테스트 전 결선·피복 마감 확인", d: "노출부·접지 상태 재확인" }
    ]
  },
  food: {
    name: "음식점 · 매장",
    specialTab: "할인 · 실수령 계산",
    specialTitle: "할인 · 쿠폰 · 배달 수수료 실수령액 계산기",
    specialDesc: "할인·쿠폰·플랫폼 수수료 적용 후 실제 입금되는 금액을 계산합니다.",
    specialView: "sp-generic",
    margin: { cost: 4200, pack: 600, fee: 12, price: 12000 },
    bep: { fixed: 6000000, price: 18000, varRate: 42, days: 26 },
    company: "OO식당",
    site: "단체 도시락 납품",
    quote: [
      { name: "시그니처 도시락", spec: "국 포함", qty: 30, price: 11000 },
      { name: "음료 추가", spec: "500ml", qty: 30, price: 1500 }
    ],
    checkTitle: "음식점 오픈 · 위생 체크리스트",
    checks: [
      { t: "식자재 신선도·보관 온도 확인", d: "냉장 5°C 이하, 냉동 -18°C 이하" },
      { t: "조리도구·도마 교차오염 방지 점검", d: "육류·채소용 구분 확인" },
      { t: "가스 밸브·환기 후드 작동 확인", d: "안전 누출 여부 점검" },
      { t: "배달 용기·수저·소스 재고 확인", d: "품목 누락 방지 세팅" },
      { t: "원산지 표시판 및 가격표 확인", d: "변경 메뉴 반영 여부 확인" },
      { t: "홀 청결·조명·POS 테스트", d: "영수증 용지 잔량 점검" }
    ]
  },
  shop: {
    name: "쇼핑몰 · 공방",
    specialTab: "할인 · 실수령 계산",
    specialTitle: "할인 · 쿠폰 · 마켓 수수료 실수령액 계산기",
    specialDesc: "할인 행사와 마켓 수수료까지 반영한 실제 정산 금액을 확인합니다.",
    specialView: "sp-generic",
    margin: { cost: 9500, pack: 3200, fee: 10, price: 29000 },
    bep: { fixed: 2500000, price: 32000, varRate: 46, days: 25 },
    company: "OO스튜디오",
    site: "거래처 소량 납품",
    quote: [
      { name: "시그니처 제품", spec: "기본 패키지", qty: 30, price: 24000 },
      { name: "선물 포장 추가", spec: "리본·카드", qty: 30, price: 2500 },
      { name: "배송비", spec: "박스 2건", qty: 2, price: 4000 }
    ],
    checkTitle: "쇼핑몰 · 공방 출고 체크리스트",
    checks: [
      { t: "상품 옵션·수량·불량 검수", d: "주문서와 실물 일치 재확인" },
      { t: "파손 방지 완충재·박스 포장 확인", d: "모서리·라벨 훼손 점검" },
      { t: "송장 오부착 방지 최종 확인", d: "수취인·연락처 일치 확인" },
      { t: "CS 문의·취소/교환 요청 확인", d: "당일 미답변 문의 점검" },
      { t: "안전 재고 및 품절 옵션 반영", d: "스토어 재고 수량 동기화" },
      { t: "정산·세금계산서 발행 일정 확인", d: "거래처 납품 건 기록" }
    ]
  },
  beauty: {
    name: "미용 · 뷰티 · 서비스",
    specialTab: "할인 · 실수령 계산",
    specialTitle: "회원권 · 할인 · 수수료 실수령액 계산기",
    specialDesc: "할인 프로모션과 예약 플랫폼 수수료 적용 후 실제 수익을 계산합니다.",
    specialView: "sp-generic",
    margin: { cost: 8000, pack: 2000, fee: 3.5, price: 55000 },
    bep: { fixed: 4000000, price: 65000, varRate: 25, days: 24 },
    company: "OO살롱",
    site: "웨딩 · 촬영 출장 패키지",
    quote: [
      { name: "기본 시술 패키지", spec: "1인 기준", qty: 2, price: 85000 },
      { name: "추가 케어 옵션", spec: "앰플 포함", qty: 2, price: 25000 }
    ],
    checkTitle: "미용 · 뷰티 · 서비스 준비 체크리스트",
    checks: [
      { t: "시술 도구 소독·멸균 완료 확인", d: "가위·브러시·기기 위생 점검" },
      { t: "수건·가운·일회용 소모품 준비", d: "당일 예약 건수 대비 여유 확인" },
      { t: "당일 예약 목록 및 특이사항 확인", d: "알레르기·민감성 메모 체크" },
      { t: "제품 유통기한 및 잔량 점검", d: "주요 약제·케어 제품 재고 확인" },
      { t: "조명·실내 온도·향 관리 확인", d: "고객 대기 공간 정리" },
      { t: "결제 단말기·리뷰 안내 준비", d: "다음 예약 안내 문자 점검" }
    ]
  },
  academy: {
    name: "학원 · 과외",
    specialTab: "할인 · 실수령 계산",
    specialTitle: "수강료 할인 · 결제 수수료 실수령액 계산기",
    specialDesc: "형제·장기 등록 할인과 카드·플랫폼 수수료를 뺀 실수령액을 계산합니다.",
    specialView: "sp-generic",
    margin: { cost: 25000, pack: 15000, fee: 2.5, price: 220000 },
    bep: { fixed: 4200000, price: 240000, varRate: 18, days: 22 },
    company: "OO학원",
    site: "정규반 수강 안내",
    quote: [
      { name: "정규 수업 (월 8회)", spec: "소수정예", qty: 1, price: 220000 },
      { name: "교재 및 프린트비", spec: "1개월분", qty: 1, price: 25000 }
    ],
    checkTitle: "학원 · 과외 수업 전 체크리스트",
    checks: [
      { t: "당일 출결·보강 학생 명단 확인", d: "결석 예정 및 문자 발송 확인" },
      { t: "수업 자료·유인물 인쇄 수량 확인", d: "여유분 2~3부 준비" },
      { t: "강의실 냉난방·조명·환기 확인", d: "수업 15분 전 쾌적 온도 세팅" },
      { t: "마이크·태블릿·전자칠판 테스트", d: "음성·필기 지연 점검" },
      { t: "수강료 납부·미납 안내 확인", d: "영수증 및 현금영수증 체크" },
      { t: "하원 안내 및 학부모 알림장 준비", d: "핵심 진도 요약 메모" }
    ]
  },
  cleaning: {
    name: "청소 · 이사",
    specialTab: "할인 · 실수령 계산",
    specialTitle: "견적 할인 · 플랫폼 수수료 실수령액 계산기",
    specialDesc: "중개 플랫폼 수수료와 할인 적용 후 실제 남는 금액을 계산합니다.",
    specialView: "sp-generic",
    margin: { cost: 45000, pack: 25000, fee: 8, price: 320000 },
    bep: { fixed: 3200000, price: 350000, varRate: 28, days: 24 },
    company: "OO홈케어",
    site: "입주 청소 (30평대)",
    quote: [
      { name: "입주 청소 기본", spec: "30평 기준", qty: 1, price: 320000 },
      { name: "줄눈 · 피톤치드 추가", spec: "욕실 2곳", qty: 1, price: 80000 },
      { name: "폐기물 반출", spec: "협의 옵션", qty: 1, price: 40000 }
    ],
    checkTitle: "청소 · 이사 현장 출발/마감 체크리스트",
    checks: [
      { t: "현장 평수·오염도·주차 가능 여부 확인", d: "사전 사진 및 엘리베이터 체크" },
      { t: "전용 약품·보호장갑·장비 적재 확인", d: "마스크·걸레 색상별 분리" },
      { t: "작업 전 기존 파손·하자 사진 촬영", d: "분쟁 예방용 증빙 보관" },
      { t: "전기·수도 정상 공급 여부 확인", d: "온수 및 배수 상태 점검" },
      { t: "작업 후 고객 동행 검수 완료", d: "미흡 구역 즉시 보완" },
      { t: "잔금 정산 및 AS 기준 안내", d: "영수증·세금계산서 발급 확인" }
    ]
  },
  auto: {
    name: "자동차 정비",
    specialTab: "할인 · 실수령 계산",
    specialTitle: "공임 할인 · 결제 수수료 실수령액 계산기",
    specialDesc: "부품·공임 할인과 카드 수수료 적용 후 실제 수익을 계산합니다.",
    specialView: "sp-generic",
    margin: { cost: 52000, pack: 8000, fee: 2.5, price: 110000 },
    bep: { fixed: 7500000, price: 165000, varRate: 48, days: 25 },
    company: "OO모터스",
    site: "정기 소모품 교환",
    quote: [
      { name: "엔진오일 교환 세트", spec: "합성유 5W-30", qty: 1, price: 85000 },
      { name: "에어컨 필터 교체", spec: "항균 필터", qty: 1, price: 25000 },
      { name: "정비 공임", spec: "기본 점검 포함", qty: 1, price: 35000 }
    ],
    checkTitle: "자동차 정비 입고 · 출고 체크리스트",
    checks: [
      { t: "입고 시 외관 스크래치·주행거리 기록", d: "고객과 사전 확인 후 서명" },
      { t: "리프트 안전 잠금 및 바퀴 고임목 확인", d: "하부 작업 전 필수 확인" },
      { t: "부품 품번·규격·수량 일치 확인", d: "차대번호 기준 오주입 방지" },
      { t: "볼트 토크·오일 레벨·누유 재확인", d: "시동 후 이상 소음 점검" },
      { t: "타이어 공기압·브레이크 잔량 메모", d: "다음 교체 주기 안내" },
      { t: "실내 보호 커버 제거 및 출고 설명", d: "교환 부품 사진 공유" }
    ]
  },
  realestate: {
    name: "부동산 · 중개",
    specialTab: "할인 · 실수령 계산",
    specialTitle: "중개보수 협의 · 수수료 실수령액 계산기",
    specialDesc: "중개보수 협의 할인과 플랫폼 광고·수수료 제외 후 실수령액을 확인합니다.",
    specialView: "sp-generic",
    margin: { cost: 150000, pack: 30000, fee: 0, price: 900000 },
    bep: { fixed: 3500000, price: 900000, varRate: 20, days: 26 },
    company: "OO공인중개사",
    site: "상가·오피스 임대차 계약",
    quote: [
      { name: "중개보수", spec: "법정 요율 내 협의", qty: 1, price: 900000 },
      { name: "등기부·건축물대장 발급", spec: "실비 안내", qty: 1, price: 0 }
    ],
    checkTitle: "부동산 계약 전 필수 체크리스트",
    checks: [
      { t: "등기부등본 소유자·근저당권 확인", d: "당일 발급본 기준 대조" },
      { t: "건축물대장 위반건축물 여부 확인", d: "용도·면적 일치 점검" },
      { t: "임대인·임차인 신분증·인감 대조", d: "대리인 계약 시 위임장 필수" },
      { t: "관리비·공과금 정산 기준 특약 기재", d: "장기수선충당금 포함 확인" },
      { t: "보증금 반환·원상복구 범위 합의", d: "사진 첨부 권장" },
      { t: "계약서·중개대상물 확인설명서 교부", d: "잔금·입주 일정 재확인" }
    ]
  }
};

let currentInd = "bakery";
let quoteRows = [];
let checkedSet = new Set();

const currentToolLabel = document.getElementById("current-tool-label");
const currentIndBadge = document.getElementById("current-ind-badge");

// Tabs
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    currentToolLabel.textContent = btn.textContent;
  });
});

// Margin calculator + visual bar
const mCost = document.getElementById("m-cost");
const mPack = document.getElementById("m-pack");
const mFee = document.getElementById("m-fee");
const mPrice = document.getElementById("m-price");
function calcMargin() {
  const cost = Number(mCost.value) || 0;
  const pack = Number(mPack.value) || 0;
  const feeRate = (Number(mFee.value) || 0) / 100;
  const price = Number(mPrice.value) || 0;
  const feeAmt = price * feeRate;
  const baseCost = cost + pack;
  const totalCost = baseCost + feeAmt;
  const profit = price - totalCost;
  const marginRate = price > 0 ? (profit / price) * 100 : 0;
  const costRate = price > 0 ? (baseCost / price) * 100 : 0;

  const isEn = (typeof bizkitLang !== "undefined" ? bizkitLang : localStorage.getItem("bizkit_lang")) === "en";
  const unit = isEn ? " KRW" : " 원";
  document.getElementById("out-m-totalcost").textContent = `${fmt(totalCost)}${unit}`;
  document.getElementById("out-m-profit").textContent = `${fmt(profit)}${unit}`;
  document.getElementById("out-m-rate").textContent = `${marginRate.toFixed(1)}%`;
  document.getElementById("out-m-costrate").textContent = `${costRate.toFixed(1)}%`;
  document.getElementById("out-m-tip").textContent = isEn
    ? (profit < 0
        ? "Operating at a loss. Raise the selling price or reduce cost/fees."
        : `Net profit after fee (${fmt(feeAmt)} KRW) on a ${fmt(price)} KRW selling price.`)
    : (profit < 0
        ? "적자 구간입니다. 판매가 조정 또는 원가·수수료 절감이 필요합니다."
        : `판매가 ${fmt(price)}원 중 수수료 ${fmt(feeAmt)}원을 제외한 순이익입니다.`);

  // Update visual split bar
  if (price > 0) {
    const pCost = Math.max(0, Math.min(100, (baseCost / price) * 100));
    const pFee = Math.max(0, Math.min(100 - pCost, (feeAmt / price) * 100));
    const pProfit = Math.max(0, 100 - pCost - pFee);
    document.getElementById("seg-cost").style.width = `${pCost}%`;
    document.getElementById("seg-fee").style.width = `${pFee}%`;
    document.getElementById("seg-profit").style.width = `${pProfit}%`;
  }
}
[mCost, mPack, mFee, mPrice].forEach((el) => el.addEventListener("input", calcMargin));
document.querySelectorAll("[data-target-margin]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = Number(btn.dataset.targetMargin) / 100;
    const feeRate = (Number(mFee.value) || 0) / 100;
    const denom = 1 - target - feeRate;
    if (denom <= 0.05) return toast("수수료+목표마진이 너무 높습니다.");
    const rec = Math.ceil(((Number(mCost.value) || 0) + (Number(mPack.value) || 0)) / denom / 100) * 100;
    mPrice.value = rec;
    calcMargin();
    toast(`목표 마진 ${btn.dataset.targetMargin}% 판매가로 맞췄어요.`);
  });
});

// BEP calculator
const bFixed = document.getElementById("b-fixed");
const bPrice = document.getElementById("b-price");
const bVar = document.getElementById("b-var");
const bDays = document.getElementById("b-days");
function calcBep() {
  const fixed = Number(bFixed.value) || 0;
  const price = Math.max(1, Number(bPrice.value) || 1);
  const vRate = Math.min(0.99, (Number(bVar.value) || 0) / 100);
  const days = Math.max(1, Number(bDays.value) || 25);
  const bepSales = fixed / Math.max(0.01, 1 - vRate);
  const monthQty = Math.ceil(bepSales / price);
  document.getElementById("out-b-sales").textContent = `${fmt(bepSales)} 원`;
  document.getElementById("out-b-monthqty").textContent = `${fmt(monthQty)} 건`;
  document.getElementById("out-b-daysales").textContent = `${fmt(bepSales / days)} 원`;
  document.getElementById("out-b-dayqty").textContent = `${Math.ceil(monthQty / days)} 건`;
}
[bFixed, bPrice, bVar, bDays].forEach((el) => el.addEventListener("input", calcBep));

// Bakery
function calcBakery() {
  const f = Number(document.getElementById("bk-flour").value) || 0;
  const rows = [
    ["밀가루 (100%)", f, false],
    ["물 · 우유", f * ((Number(document.getElementById("bk-water").value) || 0) / 100), true],
    ["버터 · 오일", f * ((Number(document.getElementById("bk-butter").value) || 0) / 100), false],
    ["설탕", f * ((Number(document.getElementById("bk-sugar").value) || 0) / 100), false],
    ["소금", f * ((Number(document.getElementById("bk-salt").value) || 0) / 100), false],
    ["이스트", f * ((Number(document.getElementById("bk-yeast").value) || 0) / 100), false]
  ];
  const total = rows.reduce((s, r) => s + r[1], 0);
  document.getElementById("bk-out").innerHTML = rows.map(([k, v, hl]) => `
    <div class="kpi ${hl ? "highlight" : ""}"><small>${k}</small><strong>${v.toFixed(v < 30 ? 1 : 0)} g</strong></div>
  `).join("") + `<div class="kpi highlight" style="grid-column:1/-1"><small>총 반죽 중량</small><strong>${fmt(total)} g</strong></div>`;
}
["bk-flour", "bk-water", "bk-butter", "bk-sugar", "bk-salt", "bk-yeast"].forEach((id) =>
  document.getElementById(id).addEventListener("input", calcBakery)
);

// Electric
function calcElectric() {
  const vl = Number(document.getElementById("el-vl").value) || 250;
  const vr = Number(document.getElementById("el-vr").value) || 220;
  const a = Number(document.getElementById("el-a").value) || 0;
  const stripW = Number(document.getElementById("el-strip-w").value) || 0;
  document.getElementById("el-out").innerHTML = `
    <div class="kpi"><small>표기 기준 (${vl}V)</small><strong>${fmt(vl * a)} W</strong></div>
    <div class="kpi highlight"><small>실사용 최대 (${vr}V)</small><strong>${fmt(vr * a)} W</strong></div>
    <div class="kpi"><small>80% 연속 권장</small><strong>${fmt(vr * a * 0.8)} W</strong></div>
    <div class="kpi"><small>SMPS (30% 여유)</small><strong>${fmt(Math.ceil(stripW * 1.3))} W+</strong></div>
  `;
}
["el-vl", "el-vr", "el-a", "el-strip-w"].forEach((id) =>
  document.getElementById(id).addEventListener("input", calcElectric)
);

// Generic discount/fee
function calcGeneric() {
  const p = Number(document.getElementById("gn-price").value) || 0;
  const d = (Number(document.getElementById("gn-disc").value) || 0) / 100;
  const c = Number(document.getElementById("gn-coupon").value) || 0;
  const f = (Number(document.getElementById("gn-fee").value) || 0) / 100;
  const after = Math.max(0, p * (1 - d) - c);
  const feeAmt = after * f;
  const net = after - feeAmt;
  document.getElementById("gn-out").innerHTML = `
    <div class="kpi"><small>할인 후 결제금액</small><strong>${fmt(after)} 원</strong></div>
    <div class="kpi"><small>예상 수수료</small><strong>${fmt(feeAmt)} 원</strong></div>
    <div class="kpi highlight"><small>실수령 예상액</small><strong>${fmt(net)} 원</strong></div>
    <div class="kpi"><small>정가 대비 실수령률</small><strong>${p > 0 ? ((net / p) * 100).toFixed(1) : "0.0"}%</strong></div>
  `;
}
["gn-price", "gn-disc", "gn-coupon", "gn-fee"].forEach((id) =>
  document.getElementById(id).addEventListener("input", calcGeneric)
);

// Quote builder
document.getElementById("q-date").value = new Date().toISOString().slice(0, 10);
const quoteBody = document.getElementById("quote-body");
const qVat = document.getElementById("q-vat");

function renderQuote() {
  quoteBody.innerHTML = quoteRows.map((r, i) => `
    <tr>
      <td><input type="text" data-q="name" data-i="${i}" value="${r.name.replace(/"/g, "&quot;")}" /></td>
      <td><input type="text" data-q="spec" data-i="${i}" value="${r.spec.replace(/"/g, "&quot;")}" /></td>
      <td class="num"><input type="number" data-q="qty" data-i="${i}" value="${r.qty}" min="1" style="width:72px;text-align:right" /></td>
      <td class="num"><input type="number" data-q="price" data-i="${i}" value="${r.price}" min="0" step="500" style="width:110px;text-align:right" /></td>
      <td class="num"><strong id="q-amt-${i}">${fmt(r.qty * r.price)}</strong></td>
      <td class="act"><button type="button" class="del-btn" data-del="${i}">×</button></td>
    </tr>
  `).join("");
  quoteBody.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", () => {
      const i = Number(inp.dataset.i);
      const k = inp.dataset.q;
      quoteRows[i][k] = (k === "qty" || k === "price") ? (Number(inp.value) || 0) : inp.value;
      document.getElementById(`q-amt-${i}`).textContent = fmt(quoteRows[i].qty * quoteRows[i].price);
      updateTotals();
    });
  });
  quoteBody.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      quoteRows.splice(Number(btn.dataset.del), 1);
      renderQuote();
    });
  });
  updateTotals();
}
function updateTotals() {
  const sub = quoteRows.reduce((s, r) => s + r.qty * r.price, 0);
  const tax = qVat.checked ? Math.round(sub * 0.1) : 0;
  document.getElementById("q-sub").textContent = `${fmt(sub)} 원`;
  document.getElementById("q-tax").textContent = `${fmt(tax)} 원`;
  document.getElementById("q-total").textContent = `${fmt(sub + tax)} 원`;
}
document.getElementById("q-add").addEventListener("click", () => {
  quoteRows.push({ name: "", spec: "", qty: 1, price: 0 });
  renderQuote();
});
qVat.addEventListener("change", updateTotals);
document.getElementById("q-print").addEventListener("click", () => window.print());
document.getElementById("q-copy").addEventListener("click", async () => {
  const comp = document.getElementById("q-company").value || "공급자";
  const site = document.getElementById("q-site").value;
  const phone = document.getElementById("q-phone").value;
  const date = document.getElementById("q-date").value;
  const sub = quoteRows.reduce((s, r) => s + r.qty * r.price, 0);
  const tax = qVat.checked ? Math.round(sub * 0.1) : 0;
  const text = [
    `[${comp}] 견적·주문 안내 (${date})`,
    site ? `건명: ${site}` : "",
    phone ? `연락처: ${phone}` : "",
    "--------------------",
    ...quoteRows.filter(r => r.name).map(r => `- ${r.name}${r.spec ? " (" + r.spec + ")" : ""} × ${r.qty} = ${fmt(r.qty * r.price)}원`),
    "--------------------",
    `공급가액: ${fmt(sub)}원`,
    qVat.checked ? `부가세(10%): ${fmt(tax)}원` : "부가세: 별도",
    `합계: ${fmt(sub + tax)}원`
  ].filter(Boolean).join("\n");
  try { await navigator.clipboard.writeText(text); toast("견적·주문 텍스트를 복사했어요."); }
  catch { toast("복사 권한을 확인해 주세요."); }
});

// Checklist
const chkList = document.getElementById("chk-list");
function renderChecks() {
  const items = INDUSTRIES[currentInd].checks;
  chkList.innerHTML = items.map((it, i) => `
    <label class="check-item ${checkedSet.has(i) ? "done" : ""}">
      <input type="checkbox" data-chk="${i}" ${checkedSet.has(i) ? "checked" : ""} />
      <span>${it.t}<small>${it.d}</small></span>
    </label>
  `).join("");
  chkList.querySelectorAll("[data-chk]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const i = Number(cb.dataset.chk);
      if (cb.checked) checkedSet.add(i); else checkedSet.delete(i);
      renderChecks();
    });
  });
  const c = checkedSet.size;
  document.getElementById("chk-status").textContent =
    c === items.length ? `${c} / ${items.length} 확인됨 · 준비 완료` : `${c} / ${items.length} 확인됨`;
  document.getElementById("chk-fill").style.width = `${(c / items.length) * 100}%`;
}
document.getElementById("chk-reset").addEventListener("click", () => { checkedSet.clear(); renderChecks(); });

// Apply industry preset
function applyIndustry(key) {
  currentInd = key;
  const ind = INDUSTRIES[key];
  document.querySelectorAll(".ind-chip").forEach((b) => b.classList.toggle("active", b.dataset.ind === key));
  currentIndBadge.textContent = ind.name;

  mCost.value = ind.margin.cost;
  mPack.value = ind.margin.pack;
  mFee.value = ind.margin.fee;
  mPrice.value = ind.margin.price;
  calcMargin();

  bFixed.value = ind.bep.fixed;
  bPrice.value = ind.bep.price;
  bVar.value = ind.bep.varRate;
  bDays.value = ind.bep.days;
  calcBep();

  document.getElementById("tab-special-btn").textContent = ind.specialTab;
  document.getElementById("sp-title").textContent = ind.specialTitle;
  document.getElementById("sp-desc").textContent = ind.specialDesc;
  document.querySelectorAll(".special-view").forEach((v) => v.hidden = v.id !== ind.specialView);
  const activeTab = document.querySelector(".tab.active");
  if (activeTab) currentToolLabel.textContent = activeTab.textContent;

  document.getElementById("q-company").value = ind.company;
  document.getElementById("q-site").value = ind.site;
  quoteRows = structuredClone(ind.quote);
  renderQuote();

  document.getElementById("chk-title").textContent = ind.checkTitle;
  const wlInd = document.getElementById("wl-ind");
  if (wlInd) wlInd.value = ind.name;
  checkedSet.clear();
  renderChecks();
}

document.querySelectorAll(".ind-chip").forEach((b) => b.addEventListener("click", () => applyIndustry(b.dataset.ind)));

// Vault (Pro preview · persisted in localStorage)
const VAULT_KEY = "bizkit_all_vault_v1";
const DEFAULT_VAULT = [
  { ind: "베이커리 · 카페", name: "소금빵", cost: 1350, price: 3200 },
  { ind: "전기 · 조명 · 설비", name: "LED 매입등 3인치", cost: 6800, price: 12000 },
  { ind: "쇼핑몰 · 공방", name: "선물 포장 패키지", cost: 1900, price: 3000 }
];
let vaultItems = DEFAULT_VAULT;
try {
  const saved = JSON.parse(localStorage.getItem(VAULT_KEY) || "null");
  if (Array.isArray(saved) && saved.length) vaultItems = saved;
} catch {}

function saveVault() {
  try { localStorage.setItem(VAULT_KEY, JSON.stringify(vaultItems)); } catch {}
}

function renderVault() {
  const tbody = document.getElementById("vault-body");
  if (!tbody) return;
  tbody.innerHTML = vaultItems.map((it, i) => {
    const rate = it.price > 0 ? ((it.price - it.cost) / it.price) * 100 : 0;
    const cls = rate < 0 ? "bad" : rate < 25 ? "low" : "ok";
    const lbl = rate < 0 ? "적자 경고" : rate < 25 ? "여유 낮음" : "양호";
    return `
      <tr>
        <td>${it.ind}</td>
        <td><strong>${it.name}</strong></td>
        <td class="num"><input type="number" data-vcost="${i}" value="${it.cost}" min="0" step="100" style="width:100px;text-align:right" /></td>
        <td class="num"><input type="number" data-vprice="${i}" value="${it.price}" min="0" step="100" style="width:100px;text-align:right" /></td>
        <td class="num"><strong>${rate.toFixed(1)}%</strong></td>
        <td class="act"><span class="status-chip ${cls}">${lbl}</span></td>
        <td class="act"><button type="button" class="del-btn" data-vdel="${i}">×</button></td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll("[data-vcost]").forEach((inp) => {
    inp.addEventListener("change", () => {
      vaultItems[Number(inp.dataset.vcost)].cost = Number(inp.value) || 0;
      saveVault();
      renderVault();
    });
  });
  tbody.querySelectorAll("[data-vprice]").forEach((inp) => {
    inp.addEventListener("change", () => {
      vaultItems[Number(inp.dataset.vprice)].price = Number(inp.value) || 0;
      saveVault();
      renderVault();
    });
  });
  tbody.querySelectorAll("[data-vdel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      vaultItems.splice(Number(btn.dataset.vdel), 1);
      saveVault();
      renderVault();
    });
  });
}

document.getElementById("v-add")?.addEventListener("click", () => {
  const name = document.getElementById("v-name").value.trim();
  const cost = Number(document.getElementById("v-cost").value) || 0;
  const price = Number(document.getElementById("v-price").value) || 0;
  if (!name) return toast("품목명을 입력해 주세요.");
  vaultItems.unshift({ ind: INDUSTRIES[currentInd].name, name, cost, price });
  document.getElementById("v-name").value = "";
  saveVault();
  renderVault();
  toast("내 품목 보관함에 저장했어요.");
});

// Pricing billing toggle & waitlist
document.querySelectorAll(".bill-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".bill-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const isYear = btn.dataset.bill === "year";
    document.getElementById("price-pro").textContent = isYear ? "7,900원" : "9,900원";
    document.getElementById("price-team").textContent = isYear ? "23,200원" : "29,000원";
  });
});

document.querySelectorAll("[data-plan]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("wl-plan").value = btn.dataset.plan;
    document.getElementById("waitlist-box")?.scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("wl-contact")?.focus();
  });
});

function renderWaitlist() {
  const el = document.getElementById("wl-list");
  if (!el) return;
  let list = [];
  try { list = JSON.parse(localStorage.getItem("bizkit_all_waitlist_v1") || "[]"); } catch {}
  if (!list.length) { el.innerHTML = ""; return; }
  el.innerHTML = `
    <div style="margin-top:16px;font-size:12.5px;font-weight:700;color:var(--ink-3)">최근 저장된 신청 (${list.length}건)</div>
    <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
      ${list.slice(0, 5).map(r => `<div style="padding:10px 12px;border-radius:10px;background:var(--bg);font-size:13px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><span><strong>${r.plan}</strong> · ${r.ind} · ${r.contact}</span><span style="color:var(--ink-3)">${(r.at || "").slice(0, 10)}</span></div>`).join("")}
    </div>
  `;
}

document.getElementById("wl-submit")?.addEventListener("click", async () => {
  const plan = document.getElementById("wl-plan").value.trim();
  const ind = document.getElementById("wl-ind").value.trim();
  const contact = document.getElementById("wl-contact").value.trim();
  const pain = document.getElementById("wl-pain").value.trim();
  if (!contact) return toast("연락처 또는 이메일을 입력해 주세요.");

  const entry = { plan, ind, contact, pain, at: new Date().toISOString() };
  try {
    const list = JSON.parse(localStorage.getItem("bizkit_all_waitlist_v1") || "[]");
    list.unshift(entry);
    localStorage.setItem("bizkit_all_waitlist_v1", JSON.stringify(list));
  } catch {}
  renderWaitlist();

  const summary = `[BizKit All 신청]\n플랜: ${plan}\n업종: ${ind}\n연락처: ${contact}\n불편한 점: ${pain || "(미입력)"}`;
  const st = document.getElementById("wl-status");
  let sentRemote = false;

  if (WAITLIST_ENDPOINT) {
    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(entry)
      });
      sentRemote = res.ok;
    } catch { sentRemote = false; }
  }

  if (st) {
    st.hidden = false;
    st.textContent = sentRemote
      ? "신청이 정상적으로 접수되었습니다. 감사합니다."
      : (WAITLIST_ENDPOINT
        ? "외부 전송에 실패하여 이 브라우저에 임시 저장했습니다. 복사된 내용을 메일/카톡으로 보내주세요."
        : "신청 내용을 이 브라우저에 저장하고 복사했습니다. (SETUP_WAITLIST.md에 따라 Formspree/구글시트 주소를 넣으면 자동 수집됩니다.)");
  }
  try { await navigator.clipboard.writeText(summary); } catch {}
  document.getElementById("wl-contact").value = "";
  document.getElementById("wl-pain").value = "";
  toast(sentRemote ? "대기열에 정상 접수되었어요." : "신청 내용을 저장·복사했어요.");
});

document.getElementById("wl-export")?.addEventListener("click", () => {
  let list = [];
  try { list = JSON.parse(localStorage.getItem("bizkit_all_waitlist_v1") || "[]"); } catch {}
  if (!list.length) return toast("아직 저장된 신청 내역이 없습니다.");
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "\uFEFF" + [
    ["일시", "플랜", "업종", "연락처", "불편한 점"].join(","),
    ...list.map(r => [r.at, r.plan, r.ind, r.contact, r.pain].map(esc).join(","))
  ].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  a.download = "bizkit-all-waitlist.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("CSV 파일을 내려받았어요.");
});

calcBakery();
calcElectric();
calcGeneric();
applyIndustry("bakery");
renderVault();
renderWaitlist();


/* ---------- KO / EN Language Switch & Paddle Billing v2 ---------- */
const BIZKIT_LANG_KEY = "bizkit_lang";
const BIZKIT_BILLING = {
  paddleClientToken: "live_c64b7b39d6c66087c0410aa1fad",
  paddleEnvironment: "production",
  paddlePrices: {
    Pro: "",   // BizKit All Pro 가격 ID 생성 후 입력 (예: pri_...)
    Team: ""   // BizKit All Team 가격 ID 생성 후 입력 (예: pri_...)
  }
};
let bizkitPaddleInit = false;

function bizkitPaddleReady() {
  return Boolean(BIZKIT_BILLING.paddleClientToken && window.Paddle && window.Paddle.Checkout);
}
function openBizkitPaddle(plan) {
  const priceId = BIZKIT_BILLING.paddlePrices[plan];
  if (!priceId || !bizkitPaddleReady()) return false;
  if (!bizkitPaddleInit) {
    try {
      if (BIZKIT_BILLING.paddleEnvironment === "sandbox" && window.Paddle.Environment) {
        window.Paddle.Environment.set("sandbox");
      }
      window.Paddle.Initialize({ token: BIZKIT_BILLING.paddleClientToken });
      bizkitPaddleInit = true;
    } catch { return false; }
  }
  window.Paddle.Checkout.open({ items: [{ priceId, quantity: 1 }] });
  return true;
}

const BIZKIT_I18N = {
  ko: {
    brand_sub: "사장님 실무 대시보드",
    mode_pill: "중립 · 전 업종 공용",
    side_footer: "모든 데이터는 내 기기에만 머뭅니다",
    ind: {
      bakery: "베이커리 · 카페",
      electric: "전기 · 조명 · 설비",
      food: "음식점 · 매장",
      shop: "쇼핑몰 · 공방",
      beauty: "미용 · 뷰티 · 서비스",
      academy: "학원 · 과외",
      cleaning: "청소 · 이사",
      auto: "자동차 정비",
      realestate: "부동산 · 중개"
    },
    tabs: {
      margin: "원가 · 마진 계산",
      bep: "손익분기 · 목표매출",
      special: "업종 전용 계산기",
      quote: "간편 견적서 · 주문서",
      vault: "내 품목 보관함",
      check: "체크리스트",
      pricing: "요금제 · 도입 문의"
    },
    h1: {
      margin: "원가 · 마진 · 판매가 계산기",
      pricing: "단순 계산기가 아닌, 사장님이 돈 내는 이유"
    },
    price_pro: "9,900원",
    price_team: "29,000원",
    price_pro_yr: "7,900원",
    price_team_yr: "23,200원",
    per_mo: "/ 월",
    btn_pro: "얼리버드 신청하기",
    btn_team: "도입 문의하기",
    btn_paddle: "Paddle로 구독하기"
  },
  en: {
    brand_sub: "Small Business Operations Dashboard",
    mode_pill: "Neutral · 9 Industries",
    side_footer: "All data stays locally in your browser",
    ind: {
      bakery: "Bakery & Cafe",
      electric: "Electrical & Lighting",
      food: "Restaurant & Store",
      shop: "Online Shop & Studio",
      beauty: "Beauty & Salon",
      academy: "Tutoring & Academy",
      cleaning: "Cleaning & Moving",
      auto: "Auto Repair",
      realestate: "Real Estate"
    },
    tabs: {
      margin: "Cost & Margin",
      bep: "Break-Even & Goal",
      special: "Industry Calculator",
      quote: "Quick Quote / Order",
      vault: "Saved Items Vault",
      check: "Checklist",
      pricing: "Pricing & Waitlist"
    },
    h1: {
      margin: "Cost, Margin & Pricing Calculator",
      pricing: "Built for real margins — not just quick math"
    },
    price_pro: "$6.99",
    price_team: "$19.99",
    price_pro_yr: "$5.59",
    price_team_yr: "$15.99",
    per_mo: "/ mo",
    btn_pro: "Join Early Access",
    btn_team: "Contact Sales",
    btn_paddle: "Subscribe with Paddle"
  }
};

let bizkitLang = localStorage.getItem(BIZKIT_LANG_KEY) || ((navigator.language || "ko").toLowerCase().startsWith("ko") ? "ko" : "en");

function applyBizkitLang(next) {
  bizkitLang = next === "en" ? "en" : "ko";
  localStorage.setItem(BIZKIT_LANG_KEY, bizkitLang);
  document.documentElement.lang = bizkitLang;
  const d = BIZKIT_I18N[bizkitLang];

  document.querySelectorAll("[data-b-lang]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.bLang === bizkitLang);
  });
  const brandSmall = document.querySelector(".brand-text small");
  if (brandSmall) brandSmall.textContent = d.brand_sub;
  const modePill = document.getElementById("mode-pill");
  if (modePill) modePill.textContent = d.mode_pill;
  const footerSpans = document.querySelectorAll(".side-footer span");
  if (footerSpans[1]) footerSpans[1].textContent = d.side_footer;

  document.querySelectorAll(".ind-chip[data-ind]").forEach(btn => {
    const key = btn.dataset.ind;
    const dot = btn.querySelector(".dot");
    btn.textContent = d.ind[key] || btn.textContent;
    if (dot) btn.prepend(dot);
  });
  document.querySelectorAll(".tab[data-tab]").forEach(btn => {
    const key = btn.dataset.tab;
    const proTag = btn.querySelector(".pro-tag");
    if (d.tabs[key]) {
      btn.textContent = d.tabs[key] + (proTag ? " " : "");
      if (proTag) btn.appendChild(proTag);
    }
  });

  // Sidebar section labels & top breadcrumb badge
  const sideLabels = document.querySelectorAll(".side-label");
  if (sideLabels[0]) sideLabels[0].textContent = bizkitLang === "en" ? "Industries" : "업종 선택";
  if (sideLabels[1]) sideLabels[1].textContent = bizkitLang === "en" ? "Tools" : "실무 도구";
  const activeIndKey = document.querySelector(".ind-chip.active")?.dataset.ind;
  const activeIndBadge = document.getElementById("current-ind-badge");
  if (activeIndBadge && activeIndKey && d.ind[activeIndKey]) activeIndBadge.textContent = d.ind[activeIndKey];
  const activeTabKey = document.querySelector(".tab.active")?.dataset.tab;
  const activeToolLbl = document.getElementById("current-tool-label");
  if (activeToolLbl && activeTabKey && d.tabs[activeTabKey]) activeToolLbl.textContent = d.tabs[activeTabKey];
  const specialTabBtn = document.getElementById("tab-special-btn");
  if (specialTabBtn) specialTabBtn.textContent = d.tabs.special;

  // Margin panel full localization
  const marginDesc = document.getElementById("margin-desc");
  if (marginDesc) marginDesc.textContent = bizkitLang === "en"
    ? "See your true net profit per unit after ingredients, packaging, and fees."
    : "재료비·포장비·수수료를 빼고 실제로 남는 순이익을 한눈에 확인하세요.";
  const heroLabel = document.querySelector("#tab-margin .hero-label");
  if (heroLabel) heroLabel.textContent = bizkitLang === "en"
    ? "Net profit per unit"
    : "1개 판매할 때 남는 돈 (순이익)";
  const miniSpans = document.querySelectorAll("#tab-margin .mini-stat span");
  if (miniSpans[0]) miniSpans[0].textContent = bizkitLang === "en" ? "Margin" : "마진율";
  if (miniSpans[1]) miniSpans[1].textContent = bizkitLang === "en" ? "Cost Ratio" : "원가율";
  if (miniSpans[2]) miniSpans[2].textContent = bizkitLang === "en" ? "Total Cost (incl. fee)" : "총 원가 (수수료 포함)";
  const barTitle = document.querySelector("#tab-margin .bar-legend > span");
  if (barTitle) barTitle.textContent = bizkitLang === "en" ? "Price Breakdown" : "판매가 구성 비율";
  const legendItems = document.querySelectorAll("#tab-margin .legend-items span");
  if (legendItems[0]) legendItems[0].innerHTML = `<i class="lg-dot c1"></i>${bizkitLang === "en" ? "Cost & Pack" : "원가·포장"}`;
  if (legendItems[1]) legendItems[1].innerHTML = `<i class="lg-dot c2"></i>${bizkitLang === "en" ? "Fee" : "수수료"}`;
  if (legendItems[2]) legendItems[2].innerHTML = `<i class="lg-dot c3"></i>${bizkitLang === "en" ? "Profit" : "순이익"}`;
  const inputH2 = document.querySelector("#tab-margin .card h2");
  if (inputH2) inputH2.textContent = bizkitLang === "en" ? "Cost & Price Inputs" : "금액 입력";
  const mLabels = document.querySelectorAll("#tab-margin .form-grid-4 label");
  const mLabelText = bizkitLang === "en"
    ? ["Materials / Unit Cost", "Packaging / Extras", "Card / Platform Fee (%)", "Selling Price"]
    : ["재료 · 매입 원가 (원)", "포장 · 부자재 · 기타 (원)", "카드 · 플랫폼 수수료 (%)", "판매가 (원)"];
  mLabels.forEach((lbl, idx) => {
    const inp = lbl.querySelector("input");
    if (inp && mLabelText[idx]) {
      lbl.childNodes[0].textContent = mLabelText[idx] + "\n";
    }
  });
  const quickLbl = document.querySelector("#tab-margin .quick-row .mini-label");
  if (quickLbl) quickLbl.textContent = bizkitLang === "en"
    ? "Quick-fit price by target margin"
    : "목표 마진율로 판매가 바로 맞추기";

  const mH1 = document.querySelector("#tab-margin .panel-head h1");
  if (mH1) mH1.textContent = d.h1.margin;
  const pH1 = document.querySelector("#tab-pricing .panel-head h1");
  if (pH1) pH1.textContent = d.h1.pricing;

  const isYear = document.querySelector(".bill-btn.active")?.dataset.bill === "year";
  const proPriceEl = document.getElementById("price-pro");
  const teamPriceEl = document.getElementById("price-team");
  if (proPriceEl) proPriceEl.textContent = isYear ? d.price_pro_yr : d.price_pro;
  if (teamPriceEl) teamPriceEl.textContent = isYear ? d.price_team_yr : d.price_team;

  const proBtn = document.querySelector('[data-plan="Pro"]');
  const teamBtn = document.querySelector('[data-plan^="Team"]');
  if (proBtn) proBtn.textContent = BIZKIT_BILLING.paddlePrices.Pro ? d.btn_paddle : d.btn_pro;
  if (teamBtn) teamBtn.textContent = BIZKIT_BILLING.paddlePrices.Team ? d.btn_paddle : d.btn_team;
  if (typeof calcMargin === "function") calcMargin();
}

document.querySelectorAll("[data-b-lang]").forEach(btn => {
  btn.addEventListener("click", () => applyBizkitLang(btn.dataset.bLang));
});
document.querySelectorAll('[data-plan="Pro"], [data-plan^="Team"]').forEach(btn => {
  btn.addEventListener("click", (ev) => {
    const tier = btn.dataset.plan.startsWith("Team") ? "Team" : "Pro";
    if (openBizkitPaddle(tier)) {
      ev.stopImmediatePropagation();
      ev.preventDefault();
    }
  }, true);
});
applyBizkitLang(bizkitLang);
document.querySelectorAll(".ind-chip, .tab").forEach(el => {
  el.addEventListener("click", () => {
    if (bizkitLang === "en") setTimeout(() => applyBizkitLang("en"), 0);
  });
});


/* ---------- Supabase Auth (Google OAuth + Email/Password) ---------- */
const BK_SB_URL = "https://accdkjxfjnasmsoixzeq.supabase.co";
const BK_SB_KEY = "sb_publishable_xN1n4oJIUsh6VFIT5C6F0Q_IlSm9-5J";
const bkSupabase = (window.supabase && window.supabase.createClient)
  ? window.supabase.createClient(BK_SB_URL, BK_SB_KEY)
  : null;

let bkUser = null;
let bkProfile = null;
const bkAuthModal = document.getElementById("bk-auth-modal");
const bkAuthBtn = document.getElementById("bk-btn-auth");
const bkAuthStatus = document.getElementById("bk-auth-status");
const bkAuthErr = document.getElementById("bk-auth-err");

function bkShowAuthErr(msg) {
  if (!bkAuthErr) return;
  bkAuthErr.textContent = msg;
  bkAuthErr.hidden = false;
}

function bkRefreshAuthUI() {
  const isEn = bizkitLang === "en";
  if (bkAuthBtn) bkAuthBtn.textContent = bkUser ? (isEn ? "Sign out" : "로그아웃") : (isEn ? "Sign in" : "로그인");
  if (bkAuthStatus) {
    if (bkUser) {
      const plan = bkProfile?.plan ? String(bkProfile.plan).toUpperCase() : "FREE";
      bkAuthStatus.textContent = `${bkUser.email} · ${plan}`;
      bkAuthStatus.hidden = false;
    } else {
      bkAuthStatus.hidden = true;
    }
  }
  const tMap = isEn ? {
    "bk-auth-title": "Sign in to BizKit All",
    "bk-auth-desc": "Sign in to sync your plan across devices. All free calculators work without an account.",
    "bk-google-label": "Continue with Google",
    "bk-divider-label": "Or sign in with email",
    "bk-email-lbl": "Email",
    "bk-pw-lbl": "Password",
    "bk-btn-signup": "Sign up",
    "bk-btn-signin": "Sign in"
  } : {
    "bk-auth-title": "BizKit All 로그인",
    "bk-auth-desc": "로그인하면 플랜 상태가 계정에 연동됩니다. 로그인 없이도 모든 무료 계산기는 그대로 쓸 수 있어요.",
    "bk-google-label": "Google로 계속하기",
    "bk-divider-label": "또는 이메일로 로그인",
    "bk-email-lbl": "이메일",
    "bk-pw-lbl": "비밀번호",
    "bk-btn-signup": "회원가입",
    "bk-btn-signin": "로그인"
  };
  for (const [id, text] of Object.entries(tMap)) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }
}

async function bkHandleUser(user) {
  bkUser = user;
  bkProfile = null;
  if (user && bkSupabase) {
    try {
      const { data } = await bkSupabase.from("profiles").select("plan, ai_credits").eq("id", user.id).single();
      if (data) bkProfile = data;
    } catch {}
    if (bkAuthModal && !bkAuthModal.hidden) bkAuthModal.hidden = true;
  }
  bkRefreshAuthUI();
}

bkAuthBtn?.addEventListener("click", async () => {
  if (bkUser && bkSupabase) {
    await bkSupabase.auth.signOut();
    showToast(bizkitLang === "en" ? "Signed out." : "로그아웃했습니다.");
    return;
  }
  if (bkAuthErr) bkAuthErr.hidden = true;
  if (bkAuthModal) bkAuthModal.hidden = false;
});
document.getElementById("bk-close-auth")?.addEventListener("click", () => { if (bkAuthModal) bkAuthModal.hidden = true; });
bkAuthModal?.addEventListener("click", (ev) => { if (ev.target === bkAuthModal) bkAuthModal.hidden = true; });

document.getElementById("bk-btn-google")?.addEventListener("click", async () => {
  if (!bkSupabase) return bkShowAuthErr(bizkitLang === "en" ? "Supabase client not ready." : "Supabase 연결이 준비되지 않았습니다.");
  const btn = document.getElementById("bk-btn-google");
  if (bkAuthErr) bkAuthErr.hidden = true;
  if (btn) btn.disabled = true;
  try {
    const { error } = await bkSupabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: "https://jake4176.github.io/bizkit-all/" }
    });
    if (error) throw error;
  } catch (e) {
    bkShowAuthErr(e.message || "Google sign-in failed.");
    if (btn) btn.disabled = false;
  }
});

async function bkEmailAuth(mode) {
  if (!bkSupabase) return;
  const email = document.getElementById("bk-auth-email")?.value.trim() || "";
  const password = document.getElementById("bk-auth-password")?.value || "";
  if (!email || password.length < 6) {
    return bkShowAuthErr(bizkitLang === "en" ? "Enter a valid email and 6+ character password." : "이메일과 6자 이상 비밀번호를 입력해 주세요.");
  }
  if (bkAuthErr) bkAuthErr.hidden = true;
  try {
    if (mode === "signup") {
      const { data, error } = await bkSupabase.auth.signUp({ email, password });
      if (error) throw error;
      if (data?.session) {
        bkAuthModal.hidden = true;
        showToast(bizkitLang === "en" ? "Signed up and logged in!" : "회원가입 및 로그인 완료!");
      } else {
        bkShowAuthErr(bizkitLang === "en" ? "Check your email to confirm your account." : "이메일 인증 링크를 확인해 주세요.");
      }
    } else {
      const { error } = await bkSupabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      bkAuthModal.hidden = true;
      showToast(bizkitLang === "en" ? "Logged in!" : "로그인했습니다!");
    }
  } catch (e) {
    bkShowAuthErr(e.message || "Authentication failed.");
  }
}
document.getElementById("bk-btn-signup")?.addEventListener("click", () => bkEmailAuth("signup"));
document.getElementById("bk-btn-signin")?.addEventListener("click", () => bkEmailAuth("signin"));
document.querySelectorAll("[data-b-lang]").forEach(btn => btn.addEventListener("click", () => setTimeout(bkRefreshAuthUI, 0)));

if (bkSupabase) {
  bkSupabase.auth.getSession().then(({ data }) => bkHandleUser(data?.session?.user || null)).catch(() => bkRefreshAuthUI());
  bkSupabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user || null;
    bkHandleUser(user);
    if (user && bkAuthModal && (event === "SIGNED_IN" || !bkAuthModal.hidden)) bkAuthModal.hidden = true;
  });
} else {
  bkRefreshAuthUI();
}
