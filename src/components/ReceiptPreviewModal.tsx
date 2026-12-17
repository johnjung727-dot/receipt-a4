"use client";

import { useEffect } from "react";
import { RotateCw, X } from "lucide-react";
import { ReceiptItem } from "@/lib/types";
import { formatFileSize, formatKRW } from "@/lib/format";

interface ReceiptPreviewModalProps {
  item: ReceiptItem | null;
  onClose: () => void;
  onRotate: (id: string) => void;
}

export function ReceiptPreviewModal({
  item,
  onClose,
  onRotate,
}: ReceiptPreviewModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="영수증 확대 미리보기"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0 pr-4">
            <h3 className="truncate text-sm font-bold text-slate-900">
              {item.merchant || item.fileName}
            </h3>
            <p className="text-xs text-slate-500">
              {item.date || "날짜 미입력"} · {item.category || "미분류"} ·{" "}
              {item.amount !== null ? `${formatKRW(item.amount)}원` : "금액 미입력"} ·{" "}
              {formatFileSize(item.sizeBytes)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onRotate(item.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCw className="h-3.5 w-3.5" />
              90° 회전
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex min-h-[320px] flex-1 items-center justify-center overflow-auto bg-slate-100 p-6">
          <img
            src={item.previewUrl}
            alt={item.merchant || item.fileName}
            className="max-h-[65vh] max-w-full rounded-lg bg-white object-contain shadow-md transition-transform duration-200"
            style={{ transform: `rotate(${item.rotation}deg)` }}
          />
        </div>

        {item.memo && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">메모:</span> {item.memo}
          </div>
        )}
      </div>
    </div>
  );
}
