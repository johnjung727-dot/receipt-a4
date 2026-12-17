export const SITE_CONFIG = {
  name: "영수증A4",
  englishName: "ReceiptA4",
  tagline: "영수증 A4 자동 정렬·합산 증빙 정리기",
  description:
    "여러 장의 영수증 사진을 서버 전송 없이 브라우저에서 바로 A4 용지(1·2·4·6·8·9장 그리드)에 자동 정렬하고, 금액 합계와 카테고리별 소계까지 한 번에 계산해 PDF·PNG·인쇄로 저장하는 무료 증빙 정리 도구입니다.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://receipt-a4.vercel.app").replace(/\/+$/, ""),
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "johnjung727@gmail.com",
  adsenseClientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "",
  adsenseSlots: {
    top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || "",
    mid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_MID || "",
    bottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM || "",
  },
  defaultCategories: [
    "식대",
    "교통·주유",
    "숙박",
    "사무용품",
    "접대·회의",
    "통신·구독",
    "택배·운송",
    "기타",
  ],
  maxFileSizeMB: 20,
  acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
} as const;

export const FAQ_ITEMS = [
  {
    question: "업로드한 영수증 사진이 서버에 저장되나요?",
    answer:
      "아니요. 영수증A4는 100% 브라우저 로컬(Client-Side) 방식으로 동작합니다. 업로드하신 영수증 이미지와 입력한 금액·상호명 정보는 외부 서버나 데이터베이스로 전송되지 않으며, PDF/PNG 생성도 모두 내 기기 안에서만 처리됩니다.",
  },
  {
    question: "회원가입이나 이용 요금이 있나요?",
    answer:
      "별도의 회원가입, 로그인, 결제 없이 모든 기능을 무료로 바로 사용할 수 있습니다. 사이트 운영 비용은 비침해적인 최소한의 광고로 유지됩니다.",
  },
  {
    question: "한 페이지에 영수증을 몇 장까지 배치할 수 있나요?",
    answer:
      "A4 세로 용지(210×297mm) 기준으로 1장, 2장, 4장, 6장, 8장, 9장 그리드 중 원하는 배치를 선택할 수 있습니다. 선택한 개수를 넘으면 자동으로 다음 A4 페이지로 분할됩니다.",
  },
  {
    question: "세로가 아닌 가로로 찍힌 영수증도 바로잡을 수 있나요?",
    answer:
      "네. 각 영수증 카드의 회전 버튼을 누르면 시계 방향으로 90°씩 즉시 회전됩니다. 회전된 상태는 A4 실시간 미리보기, PDF 다운로드, PNG/JPG 저장, 인쇄 모두 동일하게 반영됩니다.",
  },
  {
    question: "합계와 카테고리별 소계는 어떻게 계산되나요?",
    answer:
      "각 영수증에 금액과 카테고리를 입력하면 전체 합계와 카테고리별 소계가 원 단위 천단위 콤마 형식으로 실시간 자동 계산됩니다. 검색/필터를 적용한 상태에서는 검색 결과 기준 소계도 함께 확인하고, 합계 요약표를 A4 하단 또는 별지로 포함해 출력할 수 있습니다.",
  },
  {
    question: "브라우저를 새로고침하면 작업 내용이 사라지나요?",
    answer:
      "보안 및 브라우저 저장 용량 한계 때문에 영수증 이미지 파일 자체는 자동 저장되지 않지만, 문서 제목·작성자·부서·제출일 등 설정과 입력한 텍스트 메타데이터(상호명·결제일·금액·카테고리·메모)는 '자동 임시저장' 옵션을 켜 두면 localStorage에 임시 저장됩니다.",
  },
  {
    question: "인쇄할 때 여백이 잘리거나 머리글/바닥글이 함께 나옵니다.",
    answer:
      "영수증A4의 'A4 인쇄' 버튼을 누른 뒤 인쇄 대화상자에서 용지 크기를 'A4', 배율을 '100% 또는 기본값', 옵션에서 '머리글 및 바닥글' 체크를 해제하고 '배경 그래픽'을 켜면 가장 깔끔하게 출력됩니다.",
  },
  {
    question: "PDF나 이미지가 회사 경비 정산·세무 증빙으로 법적 효력이 있나요?",
    answer:
      "이 도구는 영수증 사본을 보기 좋게 정렬·합산해 정리하는 보조 도구입니다. 실제 경비 정산이나 세무 신고 시 적격증빙(신용카드 매출전표, 현금영수증, 세금계산서 등) 인정 여부와 원본 보관 의무는 관련 세법 및 소속 기관 규정에 따라 사용자가 최종 확인해야 합니다.",
  },
] as const;
