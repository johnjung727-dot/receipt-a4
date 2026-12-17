import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "영수증A4의 100% 브라우저 로컬 처리 원칙, localStorage 임시저장 안내, Google AdSense 및 제3자 광고 쿠키 고지입니다.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/privacy`,
    title: `개인정보처리방침 | ${SITE_CONFIG.name}`,
    description:
      "영수증A4의 100% 브라우저 로컬 처리 원칙, localStorage 임시저장 안내, Google AdSense 및 제3자 광고 쿠키 고지입니다.",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `개인정보처리방침 | ${SITE_CONFIG.name}`,
    description:
      "영수증A4의 100% 브라우저 로컬 처리 원칙, localStorage 임시저장 안내, Google AdSense 및 제3자 광고 쿠키 고지입니다.",
    images: ["/og-image.png"],
  },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Privacy Policy</p>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">개인정보처리방침</h1>
        <p className="text-xs text-slate-500">최종 수정일: 2026년 12월 17일</p>
      </header>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">1. 영수증 이미지의 100% 로컬 처리 원칙</h2>
        <p>
          {SITE_CONFIG.name}(이하 &quot;서비스&quot;)는 별도의 회원가입이나 로그인 기능을 제공하지 않으며,
          사용자가 업로드하는 영수증 이미지 파일 및 입력한 금액·상호명·메모 정보를 운영자 서버나
          외부 데이터베이스로 전송·저장하지 않습니다. 모든 이미지 정렬, 회전, 합계 계산, PDF/PNG
          생성 작업은 사용자의 브라우저 내에서만 실행됩니다.
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">2. 브라우저 임시저장(localStorage) 이용</h2>
        <p>
          사용자의 편의를 위해 &apos;자동 임시저장&apos; 옵션이 켜진 경우, 문서 제목·작성자·부서·제출일
          등 설정값과 입력한 텍스트 메타데이터(상호명, 결제일, 금액, 카테고리, 메모)가 사용자의 기기
          내 브라우저 저장소(<code className="rounded bg-slate-100 px-1 py-0.5 text-xs">localStorage</code>)에만
          저장됩니다. 영수증 원본 이미지 파일은 보안 및 용량 사유로 저장되지 않으며, 화면의
          &apos;전체 초기화&apos; 버튼을 통해 언제든지 즉시 삭제할 수 있습니다.
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">3. Google AdSense 및 제3자 광고 쿠키 고지</h2>
        <p>
          본 서비스는 무료 운영을 유지하기 위해 Google AdSense 등 제3자 광고 서비스를 게재할 수
          있습니다. Google을 포함한 제3자 공급업체는 쿠키를 사용하여 사용자의 이전 본 사이트 또는
          다른 웹사이트 방문 기록을 기반으로 광고를 제공할 수 있습니다.
        </p>
        <p>
          사용자는{" "}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-600 underline"
          >
            Google 광고 설정
          </a>{" "}
          또는 브라우저 쿠키 차단 설정을 통해 맞춤형 광고 쿠키 사용을 해제할 수 있습니다.
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-600">
        <h2 className="text-base font-bold text-slate-900">4. 문의처</h2>
        <p>
          개인정보 처리와 관련한 문의나 요청 사항은{" "}
          <Link href="/contact" className="font-medium text-brand-600 underline">
            문의 페이지
          </Link>{" "}
          또는 아래 이메일로 연락해 주시기 바랍니다.
        </p>
        <p className="rounded-lg bg-slate-50 px-4 py-3 font-medium text-slate-800">
          운영자 이메일: {SITE_CONFIG.contactEmail}
        </p>
      </section>
    </article>
  );
}
