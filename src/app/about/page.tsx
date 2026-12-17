import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Sparkles, Zap } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "서비스 소개",
  description:
    "영수증A4가 만들어진 이유, 100% 브라우저 로컬 처리 방식, 그리고 누구나 무료로 사용할 수 있는 운영 원칙을 안내합니다.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/about`,
    title: `서비스 소개 | ${SITE_CONFIG.name}`,
    description:
      "영수증A4가 만들어진 이유, 100% 브라우저 로컬 처리 방식, 그리고 누구나 무료로 사용할 수 있는 운영 원칙을 안내합니다.",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `서비스 소개 | ${SITE_CONFIG.name}`,
    description:
      "영수증A4가 만들어진 이유, 100% 브라우저 로컬 처리 방식, 그리고 누구나 무료로 사용할 수 있는 운영 원칙을 안내합니다.",
    images: ["/og-image.png"],
  },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">About</p>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {SITE_CONFIG.name} 소개
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          매달 반복되는 경비 정산과 영수증 증빙 제출 준비를 가장 단순하고 안전하게 끝내기 위해 만든
          무료 웹 도구입니다.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">서비스 제작 목적</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          직장인, 프리랜서, 개인사업자가 영수증 사진 여러 장을 A4 한 장에 모아 붙이려다 보면 엑셀이나
          한글(HWP)에 일일이 이미지를 삽입하고 크기를 줄여야 하는 번거로움이 큽니다.{" "}
          {SITE_CONFIG.name}는 이 단순 반복 작업을 브라우저에서 1분 안에 끝낼 수 있도록 설계했습니다.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-200/80">
          <ShieldCheck className="mb-2 h-5 w-5 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">100% 로컬 처리</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            영수증 이미지는 서버로 업로드되지 않고 브라우저 메모리와 Canvas API로만 처리됩니다.
          </p>
        </div>
        <div className="rounded-xl bg-blue-50/70 p-4 ring-1 ring-blue-200/80">
          <Zap className="mb-2 h-5 w-5 text-brand-600" />
          <h3 className="text-sm font-bold text-slate-900">설치·가입 제로</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            회원가입, 로그인, 프로그램 설치 없이 접속 즉시 모든 정렬·합산·PDF 기능을 쓸 수 있습니다.
          </p>
        </div>
        <div className="rounded-xl bg-indigo-50/70 p-4 ring-1 ring-indigo-200/80">
          <Sparkles className="mb-2 h-5 w-5 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">무료 운영 원칙</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            서버 유지비가 들지 않는 정적 웹 구조로 제작해 핵심 기능을 계속 무료로 제공합니다.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">작동 방식</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          사용자가 선택한 JPG·PNG·WebP 이미지 파일은 브라우저 내부의 임시 객체 URL로 표시되며,
          회전·그리드 배치·합계 요약표 생성은 모두 HTML5 Canvas와 클라이언트 PDF 라이브러리로
          기기 안에서 수행됩니다. 브라우저 탭을 닫거나 초기화 버튼을 누르면 이미지 데이터는 즉시
          사라집니다.
        </p>
      </section>

      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          영수증 정리하러 가기 →
        </Link>
      </div>
    </article>
  );
}
