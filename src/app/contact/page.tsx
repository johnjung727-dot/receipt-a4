import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { EmailCopyButton } from "@/components/EmailCopyButton";

export const metadata: Metadata = {
  title: "문의하기",
  description:
    "영수증A4 오류 제보, 기능 개선 제안, 광고 및 제휴 문의를 위한 운영자 연락처입니다.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/contact`,
    title: `문의하기 | ${SITE_CONFIG.name}`,
    description:
      "영수증A4 오류 제보, 기능 개선 제안, 광고 및 제휴 문의를 위한 운영자 연락처입니다.",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `문의하기 | ${SITE_CONFIG.name}`,
    description:
      "영수증A4 오류 제보, 기능 개선 제안, 광고 및 제휴 문의를 위한 운영자 연락처입니다.",
    images: ["/og-image.png"],
  },
};

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Contact</p>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">문의하기</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          기능 개선 아이디어, 브라우저 오류 제보, 광고·제휴 문의는 아래 운영자 이메일로 보내 주세요.
        </p>
      </header>

      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-brand-700">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">운영자 이메일</p>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="text-sm font-bold text-slate-900 hover:text-brand-600 sm:text-base"
            >
              {SITE_CONFIG.contactEmail}
            </a>
          </div>
        </div>

        <EmailCopyButton email={SITE_CONFIG.contactEmail} />
      </div>

      <section className="space-y-3 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">문의 시 함께 적어 주시면 좋은 내용</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>오류 제보: 사용 중인 기기/브라우저(예: 크롬, 사파리, 모바일)와 증상 설명</li>
          <li>기능 제안: A4 배치 개수, 요약표 형식 등 실제로 필요했던 작업 흐름</li>
          <li>광고·제휴 문의: 소속 및 제안 내용 (영업일 기준 순차 회신)</li>
        </ul>
        <p className="rounded-lg bg-blue-50 px-4 py-3 text-xs text-blue-900">
          ※ 영수증 이미지나 민감한 개인정보(주민등록번호, 카드 전체 번호 등)는 문의 이메일에
          첨부하지 마세요.
        </p>
      </section>
    </article>
  );
}
