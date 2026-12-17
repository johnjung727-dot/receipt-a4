"use client";

import { useEffect, useRef } from "react";
import { SITE_CONFIG } from "@/config/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  position: "top" | "mid" | "bottom";
  className?: string;
}

export function AdSlot({ position, className = "" }: AdSlotProps) {
  const pushedRef = useRef(false);
  const clientId = SITE_CONFIG.adsenseClientId;
  const slotId = SITE_CONFIG.adsenseSlots[position];
  const isLive = Boolean(clientId && slotId);

  useEffect(() => {
    if (!isLive || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // AdSense script blocked or unavailable in dev/preview
    }
  }, [isLive]);

  if (!isLive) {
    return (
      <aside
        aria-label="광고 영역 안내"
        className={`no-print my-4 flex min-h-[76px] w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-4 py-3 text-center text-xs text-slate-400 ${className}`}
      >
        <span>
          광고 영역 ({position.toUpperCase()}) · 환경변수{" "}
          <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px] text-slate-500">
            NEXT_PUBLIC_ADSENSE_CLIENT_ID
          </code>{" "}
          설정 시 Google AdSense 광고가 표시됩니다.
        </span>
      </aside>
    );
  }

  return (
    <div className={`no-print my-4 min-h-[90px] w-full overflow-hidden text-center ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
