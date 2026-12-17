import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <img
            src="/icon.svg"
            alt={`${SITE_CONFIG.name} 로고`}
            width={34}
            height={34}
            className="h-8 w-8 rounded-lg shadow-sm"
          />
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
              {SITE_CONFIG.name}
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              {SITE_CONFIG.tagline}
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="주요 메뉴">
          <Link
            href="/"
            className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            정리기
          </Link>
          <Link
            href="/about"
            className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            소개
          </Link>
          <Link
            href="/contact"
            className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            문의
          </Link>
          <span className="ml-1 hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% 브라우저 로컬 처리
          </span>
        </nav>
      </div>
    </header>
  );
}
