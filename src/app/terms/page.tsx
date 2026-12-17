import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "이용약관 및 면책 조항",
  description:
    "영수증A4 이용 규칙과 세무·회계 최종 검수 책임에 관한 면책 조항을 안내합니다.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/terms`,
    title: `이용약관 및 면책 조항 | ${SITE_CONFIG.name}`,
    description:
      "영수증A4 이용 규칙과 세무·회계 최종 검수 책임에 관한 면책 조항을 안내합니다.",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `이용약관 및 면책 조항 | ${SITE_CONFIG.name}`,
    description:
      "영수증A4 이용 규칙과 세무·회계 최종 검수 책임에 관한 면책 조항을 안내합니다.",
    images: ["/og-image.png"],
  },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Terms of Service</p>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          이용약관 및 면책 조항
        </h1>
        <p className="text-xs text-slate-500">최종 수정일: 2026년 12월 17일</p>
      </header>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">1. 서비스의 성격</h2>
        <p>
          {SITE_CONFIG.name}는 사용자가 보유한 영수증 이미지를 A4 용지 규격에 맞춰 정렬·배치하고,
          사용자가 직접 입력한 금액과 분류 정보를 바탕으로 단순 합산을 보조하는 무료 유틸리티
          서비스입니다.
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">2. 세무·회계 면책 조항</h2>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-amber-950">
          <p className="font-semibold">
            본 서비스가 생성하는 PDF·PNG·인쇄물 및 합계 요약표는 정리 보조 자료입니다.
          </p>
          <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
            실제 경비 정산, 부가가치세·소득세·법인세 신고 시 적격증빙 인정 여부, 금액의 정확성,
            영수증 원본 보관 의무 등 <strong>모든 세무·회계·법적 최종 검수 책임은 사용자 본인</strong>에게
            있습니다. 제출 전 반드시 원본 영수증과 합계 금액을 직접 대조해 확인하시기 바랍니다.
          </p>
        </div>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">3. 이용자의 의무</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>사용자는 본인이 정당한 권한을 가진 영수증 및 이미지 파일만 사용해야 합니다.</li>
          <li>위조·변조된 증빙 자료 생성 등 불법적인 목적으로 서비스를 이용해서는 안 됩니다.</li>
          <li>서비스의 정상적인 운영을 방해하는 자동화 접근이나 과도한 요청을 금지합니다.</li>
        </ul>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">4. 서비스 변경 및 중단</h2>
        <p>
          운영자는 사전 예고 없이 서비스의 일부 기능, UI 또는 광고 배치를 개선·변경하거나
          중단할 수 있으며, 브라우저 환경이나 사용자 기기 사양에 따른 파일 손실·오류에 대해서는
          관련 법령이 허용하는 범위 내에서 책임을 지지 않습니다.
        </p>
      </section>
    </article>
  );
}
