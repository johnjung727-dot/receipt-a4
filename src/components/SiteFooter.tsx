import Link from "next/link";
import { Lock } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-12 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-slate-900">
              {SITE_CONFIG.name}{" "}
              <span className="font-normal text-slate-500">({SITE_CONFIG.englishName})</span>
            </p>
            <p className="flex items-center gap-1.5 text-xs text-slate-600">
              <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              영수증 이미지는 서버로 전송되지 않고 내 브라우저에서만 안전하게 처리됩니다.
            </p>
            <p className="text-[11px] text-slate-400">
              본 도구는 경비·증빙 정리 보조용이며, 세무/회계상 적격증빙 및 최종 검수 책임은 사용자에게 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
            <Link href="/about" className="hover:text-brand-600 transition-colors">
              서비스 소개
            </Link>
            <Link href="/privacy" className="hover:text-brand-600 transition-colors">
              개인정보처리방침
            </Link>
            <Link href="/terms" className="hover:text-brand-600 transition-colors">
              이용약관·면책
            </Link>
            <Link href="/contact" className="hover:text-brand-600 transition-colors">
              문의하기
            </Link>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-200/80 pt-4 text-[11px] text-slate-400">
          © {year} {SITE_CONFIG.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
