"use client";

import { Download, Image as ImageIcon } from "lucide-react";
import { A4PageChunk, DocumentHeader, LayoutSettings, ReceiptItem } from "@/lib/types";
import { calculateTotals, formatKRW } from "@/lib/format";
import { getGridSpec } from "@/lib/pagination";

interface A4PreviewSheetProps {
  chunk: A4PageChunk;
  allItems: ReceiptItem[];
  header: DocumentHeader;
  settings: LayoutSettings;
  isExporting: boolean;
  onDownloadPage: (chunk: A4PageChunk, format: "png" | "jpeg") => void;
}

export function A4PreviewSheet({
  chunk,
  allItems,
  header,
  settings,
  isExporting,
  onDownloadPage,
}: A4PreviewSheetProps) {
  const { cols, rows } = getGridSpec(settings.perPage);
  const totals = calculateTotals(allItems);
  const globalStartIdx =
    chunk.items.length > 0 ? allItems.findIndex((it) => it.id === chunk.items[0].id) : 0;

  return (
    <div className="space-y-2">
      {/* Page control bar (hidden on print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span className="font-semibold text-slate-700">
          {chunk.type === "summary"
            ? `페이지 ${chunk.pageNumber} / ${chunk.totalPages} · 합계 요약 별지`
            : `페이지 ${chunk.pageNumber} / ${chunk.totalPages} · 영수증 ${chunk.items.length}장`}
        </span>
        {allItems.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isExporting}
              onClick={() => onDownloadPage(chunk, "png")}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              PNG
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => onDownloadPage(chunk, "jpeg")}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              JPG
            </button>
          </div>
        )}
      </div>

      {/* Actual A4 sheet ratio: 210 / 297 */}
      <article
        className="print-sheet relative mx-auto flex w-full flex-col overflow-hidden rounded-md border border-slate-300 bg-white shadow-sm"
        style={{
          aspectRatio: "210 / 297",
          padding: `${(settings.marginMm / 210) * 100}%`,
        }}
      >
        {/* Document Header */}
        {header.enabled ? (
          <div className="mb-2 border-b border-slate-300 pb-1.5 sm:mb-3 sm:pb-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                {header.title.trim() || "영수증 증빙 자료"}
              </h3>
              <span className="shrink-0 text-[9px] font-semibold text-slate-500 sm:text-[10px]">
                {chunk.pageNumber} / {chunk.totalPages}
              </span>
            </div>
            {(header.department || header.author || header.submittedDate) && (
              <p className="mt-0.5 truncate text-[9px] text-slate-500 sm:text-[10px]">
                {[
                  header.department.trim() && `부서: ${header.department.trim()}`,
                  header.author.trim() && `작성자: ${header.author.trim()}`,
                  header.submittedDate.trim() && `제출일: ${header.submittedDate.trim()}`,
                ]
                  .filter(Boolean)
                  .join("  |  ")}
              </p>
            )}
          </div>
        ) : (
          <div className="mb-1 text-right text-[9px] text-slate-400">
            {chunk.pageNumber} / {chunk.totalPages}
          </div>
        )}

        {/* Sheet Body */}
        {chunk.type === "summary" ? (
          <div className="flex flex-1 flex-col gap-3 overflow-hidden text-[10px] sm:text-xs">
            <div className="flex items-center justify-between rounded-md border border-blue-200 bg-blue-50 px-3 py-2">
              <div>
                <p className="font-bold text-blue-950">영수증 경비 합계 요약표</p>
                <p className="text-[9px] text-slate-600 sm:text-[10px]">
                  총 {allItems.length}건 (금액 입력 {totals.pricedCount}건 / 미입력{" "}
                  {totals.unpricedCount}건)
                </p>
              </div>
              <p className="text-sm font-extrabold text-brand-700 sm:text-base">
                {formatKRW(totals.grandTotal)}원
              </p>
            </div>

            <div>
              <p className="mb-1 font-bold text-slate-800">1. 카테고리별 소계</p>
              <table className="w-full border-collapse text-[9px] sm:text-[10px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="border border-slate-200 px-2 py-1 text-left">카테고리</th>
                    <th className="border border-slate-200 px-2 py-1 text-right">건수</th>
                    <th className="border border-slate-200 px-2 py-1 text-right">소계 (원)</th>
                  </tr>
                </thead>
                <tbody>
                  {totals.categories.map((cat) => (
                    <tr key={cat.category}>
                      <td className="border border-slate-200 px-2 py-1">{cat.category}</td>
                      <td className="border border-slate-200 px-2 py-1 text-right">
                        {cat.count}건
                      </td>
                      <td className="border border-slate-200 px-2 py-1 text-right font-medium">
                        {formatKRW(cat.total)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-blue-50/70 font-bold text-blue-950">
                    <td className="border border-blue-200 px-2 py-1">합계</td>
                    <td className="border border-blue-200 px-2 py-1 text-right">
                      {allItems.length}건
                    </td>
                    <td className="border border-blue-200 px-2 py-1 text-right">
                      {formatKRW(totals.grandTotal)}원
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">
              <p className="mb-1 font-bold text-slate-800">2. 영수증 상세 내역</p>
              <table className="w-full border-collapse text-[8px] sm:text-[9px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="border border-slate-200 px-1.5 py-0.5 text-left">No.</th>
                    <th className="border border-slate-200 px-1.5 py-0.5 text-left">결제일</th>
                    <th className="border border-slate-200 px-1.5 py-0.5 text-left">상호명</th>
                    <th className="border border-slate-200 px-1.5 py-0.5 text-left">카테고리</th>
                    <th className="border border-slate-200 px-1.5 py-0.5 text-right">금액</th>
                  </tr>
                </thead>
                <tbody>
                  {allItems.slice(0, 18).map((item, idx) => (
                    <tr key={item.id}>
                      <td className="border border-slate-200 px-1.5 py-0.5">{idx + 1}</td>
                      <td className="border border-slate-200 px-1.5 py-0.5 whitespace-nowrap">
                        {item.date || "-"}
                      </td>
                      <td className="max-w-[110px] truncate border border-slate-200 px-1.5 py-0.5">
                        {item.merchant || item.fileName}
                      </td>
                      <td className="border border-slate-200 px-1.5 py-0.5">
                        {item.category || "미분류"}
                      </td>
                      <td className="border border-slate-200 px-1.5 py-0.5 text-right whitespace-nowrap">
                        {item.amount !== null ? formatKRW(item.amount) : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {allItems.length > 18 && (
                <p className="mt-1 text-[8px] text-slate-500">
                  ※ 외 {allItems.length - 18}건은 앞 페이지 캡션을 참고하세요.
                </p>
              )}
            </div>
          </div>
        ) : chunk.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
            <p className="text-xs font-semibold text-slate-500 sm:text-sm">
              여기에 A4 미리보기가 실시간 표시됩니다
            </p>
            <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
              영수증 사진을 업로드하면 {settings.perPage}장 그리드로 자동 정렬됩니다.
            </p>
          </div>
        ) : (
          <div
            className="grid min-h-0 flex-1"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
              gap: `${Math.max(3, settings.gapMm * 1.4)}px`,
            }}
          >
            {chunk.items.map((item, idx) => {
              const seq = (globalStartIdx >= 0 ? globalStartIdx : 0) + idx + 1;
              return (
                <div
                  key={item.id}
                  className={`flex min-h-0 flex-col overflow-hidden bg-white ${
                    settings.showBorder ? "border border-slate-300" : ""
                  }`}
                >
                  <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-1">
                    <img
                      src={item.previewUrl}
                      alt={item.merchant || item.fileName}
                      className="max-h-full max-w-full object-contain"
                      style={{
                        transform: `rotate(${item.rotation}deg)`,
                      }}
                    />
                  </div>
                  {settings.showCaption && (
                    <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-1.5 py-0.5 leading-tight">
                      <p className="truncate text-[8px] font-semibold text-slate-800 sm:text-[9px]">
                        #{seq} {item.merchant || item.fileName}
                      </p>
                      <p
                        className={`truncate text-[7px] sm:text-[8px] ${
                          item.amount !== null ? "font-medium text-brand-700" : "text-slate-400"
                        }`}
                      >
                        {[
                          item.date,
                          item.category,
                          item.amount !== null ? `${formatKRW(item.amount)}원` : "금액 미입력",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Inline Summary on Last Page */}
        {chunk.showInlineSummary && (
          <div className="mt-2 shrink-0 rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-[9px] sm:text-[10px]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1">
              <span className="font-bold text-slate-800">합계 요약</span>
              <span className="font-bold text-brand-700">
                총 {allItems.length}건 · {formatKRW(totals.grandTotal)}원
              </span>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[8px] text-slate-600 sm:text-[9px]">
              {totals.categories.slice(0, 6).map((cat) => (
                <span key={cat.category}>
                  {cat.category}({cat.count}): {formatKRW(cat.total)}원
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer disclaimer */}
        <p className="mt-1.5 shrink-0 text-center text-[7px] text-slate-400 sm:text-[8px]">
          영수증A4 · 브라우저 로컬 생성 (최종 세무/회계 검수 책임은 사용자에게 있습니다)
        </p>
      </article>
    </div>
  );
}
