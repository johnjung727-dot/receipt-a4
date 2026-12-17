import type { Metadata } from "next";
import { FAQ_ITEMS, SITE_CONFIG } from "@/config/site";
import { ReceiptOrganizer } from "@/components/ReceiptOrganizer";
import { GuideSection } from "@/components/GuideSection";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — 영수증 A4 자동 정렬·합산 증빙 정리기`,
  description: SITE_CONFIG.description,
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero Header */}
      <section className="no-print mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          영수증 A4 자동 정렬·합산 증빙 정리기
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          여러 장의 영수증 사진을 한 번에 올려 A4(1·2·4·6·8·9장)로 자동 배치하고,
          금액 합계와 카테고리별 소계까지 바로 계산해 PDF·PNG·인쇄로 저장하세요.
        </p>
      </section>

      <AdSlot position="top" />

      {/* Interactive Main Tool */}
      <ReceiptOrganizer />

      <AdSlot position="mid" />

      {/* Guide, Tips & FAQ */}
      <GuideSection />

      <AdSlot position="bottom" />
    </>
  );
}
