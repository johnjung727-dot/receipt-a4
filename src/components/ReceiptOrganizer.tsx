"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Calculator,
  FileDown,
  GripVertical,
  Loader2,
  Printer,
  RotateCcw,
  RotateCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import {
  A4PageChunk,
  DocumentHeader,
  GridLayoutCount,
  LayoutSettings,
  ReceiptItem,
  RotationDegree,
  SummaryPlacement,
} from "@/lib/types";
import {
  calculateTotals,
  createReceiptId,
  filterReceipts,
  formatFileSize,
  formatKRW,
  getTodayISO,
  parseAmountInput,
} from "@/lib/format";
import { paginateReceipts } from "@/lib/pagination";
import {
  clearDraftStorage,
  loadDraftFromStorage,
  readAutoSavePreference,
  saveDraftToStorage,
  writeAutoSavePreference,
} from "@/lib/storage";
import { downloadAllPagesAsPdf, downloadPageAsImage } from "@/lib/renderer";
import { A4PreviewSheet } from "./A4PreviewSheet";
import { ReceiptPreviewModal } from "./ReceiptPreviewModal";

const GRID_OPTIONS: GridLayoutCount[] = [1, 2, 4, 6, 8, 9];

function getDefaultHeader(): DocumentHeader {
  return {
    enabled: true,
    title: "경비 증빙 영수증 모음",
    author: "",
    department: "",
    submittedDate: getTodayISO(),
  };
}

function getDefaultSettings(): LayoutSettings {
  return {
    perPage: 4,
    marginMm: 12,
    gapMm: 4,
    showBorder: true,
    showCaption: true,
    summaryPlacement: "last-page-bottom",
  };
}

function readImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = url;
  });
}

function createSampleReceiptDataUrl(
  title: string,
  date: string,
  amount: number,
  category: string,
  accent: string
): string {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 480, 680);

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 456, 656);

  ctx.fillStyle = accent;
  ctx.fillRect(12, 12, 456, 16);

  ctx.fillStyle = "#0f172a";
  ctx.font = 'bold 28px "Noto Sans KR", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(title, 240, 88);

  ctx.fillStyle = "#64748b";
  ctx.font = '18px "Noto Sans KR", sans-serif';
  ctx.fillText("신용카드 매출전표 (샘플)", 240, 124);

  ctx.strokeStyle = "#94a3b8";
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(42, 160);
  ctx.lineTo(438, 160);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "left";
  ctx.fillStyle = "#334155";
  ctx.font = '20px "Noto Sans KR", sans-serif';
  ctx.fillText(`거래일시: ${date} 12:34`, 44, 214);
  ctx.fillText(`분류: ${category}`, 44, 254);
  ctx.fillText("결제수단: 법인/개인카드 (일시불)", 44, 294);
  ctx.fillText("승인번호: 00123456", 44, 334);

  ctx.strokeStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(42, 376);
  ctx.lineTo(438, 376);
  ctx.stroke();

  const supply = Math.round(amount / 1.1);
  const vat = amount - supply;

  ctx.fillStyle = "#475569";
  ctx.font = '19px "Noto Sans KR", sans-serif';
  ctx.fillText("공급가액", 44, 424);
  ctx.fillText("부가세(VAT)", 44, 464);

  ctx.textAlign = "right";
  ctx.fillText(`${formatKRW(supply)}원`, 436, 424);
  ctx.fillText(`${formatKRW(vat)}원`, 436, 464);

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 496);
  ctx.lineTo(438, 496);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = 'bold 26px "Noto Sans KR", sans-serif';
  ctx.fillText("합계 금액", 44, 548);
  ctx.textAlign = "right";
  ctx.fillStyle = accent;
  ctx.fillText(`${formatKRW(amount)}원`, 436, 548);

  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = '15px "Noto Sans KR", sans-serif';
  ctx.fillText("※ 테스트용 샘플 이미지입니다 (실제 영수증으로 교체하세요)", 240, 628);

  return canvas.toDataURL("image/png");
}

export function ReceiptOrganizer() {
  const [receipts, setReceipts] = useState<ReceiptItem[]>([]);
  const [header, setHeader] = useState<DocumentHeader>(getDefaultHeader);
  const [settings, setSettings] = useState<LayoutSettings>(getDefaultSettings);
  const [autoSave, setAutoSave] = useState<boolean>(true);
  const [draftNotice, setDraftNotice] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isDraggingFiles, setIsDraggingFiles] = useState<boolean>(false);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("전체");
  const [previewItem, setPreviewItem] = useState<ReceiptItem | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const receiptsRef = useRef<ReceiptItem[]>([]);

  useEffect(() => {
    receiptsRef.current = receipts;
  }, [receipts]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      receiptsRef.current.forEach((item) => {
        if (item.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, []);

  // Load saved preferences & text draft once on client mount
  useEffect(() => {
    const enabled = readAutoSavePreference();
    setAutoSave(enabled);
    if (enabled) {
      const draft = loadDraftFromStorage();
      if (draft) {
        setHeader(draft.header);
        setSettings(draft.settings);
        if (draft.receiptMeta.length > 0) {
          setDraftNotice(
            `이전에 임시저장된 설정과 메타데이터 ${draft.receiptMeta.length}건을 불러왔습니다. (보안상 영수증 이미지는 다시 업로드해 주세요)`
          );
        }
      }
    }
    setHydrated(true);
  }, []);

  // Auto-save settings & text metadata
  useEffect(() => {
    if (!hydrated) return;
    writeAutoSavePreference(autoSave);
    if (!autoSave) return;
    saveDraftToStorage(header, settings, receipts);
  }, [hydrated, autoSave, header, settings, receipts]);

  const showToast = useCallback((msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? "" : prev));
    }, 3200);
  }, []);

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      setErrorMessage("");
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const rejected: string[] = [];
      const newItems: ReceiptItem[] = [];

      for (const file of files) {
        const isAllowedType = SITE_CONFIG.acceptedMimeTypes.includes(
          file.type as (typeof SITE_CONFIG.acceptedMimeTypes)[number]
        );
        if (!isAllowedType) {
          rejected.push(`${file.name} (지원하지 않는 형식)`);
          continue;
        }
        if (file.size > SITE_CONFIG.maxFileSizeMB * 1024 * 1024) {
          rejected.push(`${file.name} (${SITE_CONFIG.maxFileSizeMB}MB 초과)`);
          continue;
        }

        const previewUrl = URL.createObjectURL(file);
        const dims = await readImageDimensions(previewUrl);
        newItems.push({
          id: createReceiptId(),
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          previewUrl,
          rotation: 0,
          merchant: "",
          date: getTodayISO(),
          amount: null,
          category: SITE_CONFIG.defaultCategories[0],
          memo: "",
          naturalWidth: dims.width,
          naturalHeight: dims.height,
          addedAt: Date.now(),
        });
      }

      if (newItems.length > 0) {
        setReceipts((prev) => [...prev, ...newItems]);
        showToast(`영수증 ${newItems.length}장을 추가했습니다.`);
      }
      if (rejected.length > 0) {
        setErrorMessage(`제외된 파일: ${rejected.join(", ")}`);
      }
    },
    [showToast]
  );

  const handleAddSamples = () => {
    const today = getTodayISO();
    const samples = [
      { merchant: "강남김치찌개", date: today, amount: 18000, category: "식대", memo: "점심 팀 식사", color: "#1d4ed8" },
      { merchant: "카카오T 택시", date: today, amount: 14500, category: "교통·주유", memo: "외근 이동", color: "#047857" },
      { merchant: "오피스디포 선릉점", date: today, amount: 32400, category: "사무용품", memo: "A4용지·필기구", color: "#4338ca" },
      { merchant: "스타벅스 테헤란로점", date: today, amount: 11800, category: "접대·회의", memo: "미팅 음료", color: "#b45309" },
      { merchant: "GS25 강남역점", date: today, amount: 6500, category: "식대", memo: "간식 구매", color: "#0f766e" },
    ];

    const created: ReceiptItem[] = samples.map((s) => ({
      id: createReceiptId(),
      fileName: `${s.merchant}.png`,
      mimeType: "image/png",
      sizeBytes: 42000,
      previewUrl: createSampleReceiptDataUrl(s.merchant, s.date, s.amount, s.category, s.color),
      rotation: 0,
      merchant: s.merchant,
      date: s.date,
      amount: s.amount,
      category: s.category,
      memo: s.memo,
      naturalWidth: 480,
      naturalHeight: 680,
      addedAt: Date.now(),
    }));

    setReceipts((prev) => [...prev, ...created]);
    showToast("테스트용 샘플 영수증 5장을 추가했습니다.");
  };

  const updateItem = (id: string, patch: Partial<ReceiptItem>) => {
    setReceipts((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const rotateItem = (id: string) => {
    setReceipts((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const nextRot = ((it.rotation + 90) % 360) as RotationDegree;
        const updated = { ...it, rotation: nextRot };
        if (previewItem?.id === id) setPreviewItem(updated);
        return updated;
      })
    );
  };

  const deleteItem = (id: string) => {
    setReceipts((prev) => {
      const target = prev.find((it) => it.id === id);
      if (target && target.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((it) => it.id !== id);
    });
    if (previewItem?.id === id) setPreviewItem(null);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    setReceipts((prev) => {
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  const reorderByDrop = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    setReceipts((prev) => {
      const fromIdx = prev.findIndex((it) => it.id === sourceId);
      const toIdx = prev.findIndex((it) => it.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleResetAll = () => {
    const ok = window.confirm("업로드한 영수증과 입력한 정보, 임시저장 내용을 모두 초기화할까요?");
    if (!ok) return;
    receipts.forEach((it) => {
      if (it.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(it.previewUrl);
      }
    });
    setReceipts([]);
    setHeader(getDefaultHeader());
    setSettings(getDefaultSettings());
    setSearchQuery("");
    setCategoryFilter("전체");
    setDraftNotice("");
    setErrorMessage("");
    clearDraftStorage();
    showToast("모든 작업 내용과 임시저장 데이터를 초기화했습니다.");
  };

  const isFiltered = Boolean(searchQuery.trim() || categoryFilter !== "전체");

  const filteredReceipts = useMemo(
    () => filterReceipts(receipts, searchQuery, categoryFilter),
    [receipts, searchQuery, categoryFilter]
  );

  const allTotals = useMemo(() => calculateTotals(receipts), [receipts]);
  const filteredTotals = useMemo(
    () => calculateTotals(filteredReceipts),
    [filteredReceipts]
  );

  const availableCategories = useMemo(() => {
    const set = new Set<string>(SITE_CONFIG.defaultCategories);
    receipts.forEach((it) => {
      if (it.category.trim()) set.add(it.category.trim());
    });
    return ["전체", ...Array.from(set)];
  }, [receipts]);

  const pageChunks = useMemo(
    () => paginateReceipts(receipts, settings.perPage, settings.summaryPlacement),
    [receipts, settings.perPage, settings.summaryPlacement]
  );

  const handleDownloadPdf = async () => {
    if (receipts.length === 0) {
      setErrorMessage("PDF로 저장하려면 먼저 영수증 이미지를 1장 이상 업로드해 주세요.");
      return;
    }
    setIsExporting(true);
    setErrorMessage("");
    try {
      await downloadAllPagesAsPdf(pageChunks, receipts, header, settings);
      showToast(`A4 PDF(${pageChunks.length}페이지)를 다운로드했습니다.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "PDF 생성 중 오류가 발생했습니다."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPageImage = async (chunk: A4PageChunk, format: "png" | "jpeg") => {
    setIsExporting(true);
    setErrorMessage("");
    try {
      await downloadPageAsImage(chunk, receipts, header, settings, format);
      showToast(`페이지 ${chunk.pageNumber} ${format.toUpperCase()} 파일을 저장했습니다.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "이미지 저장 중 오류가 발생했습니다."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    if (receipts.length === 0) {
      setErrorMessage("인쇄하려면 먼저 영수증 이미지를 1장 이상 업로드해 주세요.");
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Privacy & Quick Action Banner */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <p className="text-xs leading-relaxed text-emerald-900 sm:text-sm">
            <strong>개인정보 안심 처리:</strong> 영수증 이미지는 서버로 전송되지 않고{" "}
            <span className="underline decoration-emerald-400 underline-offset-2">
              내 브라우저에서만 처리
            </span>
            됩니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-emerald-200">
            <input
              type="checkbox"
              checked={autoSave}
              onChange={(e) => setAutoSave(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            자동 임시저장
          </label>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            전체 초기화
          </button>
        </div>
      </div>

      {/* Notices */}
      {draftNotice && (
        <div className="no-print flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
          <span>{draftNotice}</span>
          <button
            type="button"
            onClick={() => setDraftNotice("")}
            aria-label="알림 닫기"
            className="text-blue-500 hover:text-blue-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="no-print rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-medium text-emerald-700 shadow-sm"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="no-print flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage("")}
            aria-label="오류 닫기"
            className="text-red-500 hover:text-red-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main 2-column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Control Column (Hidden when printing) */}
        <div className="no-print space-y-5 lg:col-span-6">
          {/* Upload Dropzone */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                1. 영수증 이미지 업로드
              </h2>
              <button
                type="button"
                onClick={handleAddSamples}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 transition"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                샘플 5장 체험
              </button>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFiles(true);
              }}
              onDragLeave={() => setIsDraggingFiles(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingFiles(false);
                if (e.dataTransfer.files) {
                  void handleFiles(e.dataTransfer.files);
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
                isDraggingFiles
                  ? "border-brand-500 bg-brand-50"
                  : "border-slate-300 bg-slate-50/70 hover:border-brand-500 hover:bg-blue-50/40"
              }`}
            >
              <Upload className="mb-2 h-8 w-8 text-brand-600" />
              <p className="text-sm font-semibold text-slate-800">
                여기에 영수증 사진을 끌어다 놓거나 클릭하세요
              </p>
              <p className="mt-1 text-xs text-slate-500">
                JPG, PNG, WebP · 여러 장 동시 선택 가능 (파일당 최대 {SITE_CONFIG.maxFileSizeMB}MB)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) {
                    void handleFiles(e.target.files);
                    e.target.value = "";
                  }
                }}
              />
            </div>
          </section>

          {/* Layout & Header Settings */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              2. A4 정렬·헤더 설정
            </h2>

            {/* Grid Count */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                A4 1장당 배치 개수
              </label>
              <div className="grid grid-cols-6 gap-1.5">
                {GRID_OPTIONS.map((count) => {
                  const active = settings.perPage === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, perPage: count }))}
                      className={`rounded-lg py-2 text-xs font-bold transition ${
                        active
                          ? "bg-brand-600 text-white shadow-sm"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {count}장
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliders */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-700">
                  <span>용지 여백</span>
                  <span className="font-bold text-brand-700">{settings.marginMm}mm</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={20}
                  step={1}
                  value={settings.marginMm}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, marginMm: Number(e.target.value) }))
                  }
                  className="w-full accent-brand-600"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-700">
                  <span>사진 간격</span>
                  <span className="font-bold text-brand-700">{settings.gapMm}mm</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={1}
                  value={settings.gapMm}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, gapMm: Number(e.target.value) }))
                  }
                  className="w-full accent-brand-600"
                />
              </div>
            </div>

            {/* Checkboxes & Summary placement */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-700">
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                <input
                  type="checkbox"
                  checked={settings.showBorder}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, showBorder: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-600"
                />
                테두리 표시
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                <input
                  type="checkbox"
                  checked={settings.showCaption}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, showCaption: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-600"
                />
                캡션(상호·금액) 표시
              </label>
            </div>

            <div>
              <label
                htmlFor="summary-placement"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                합계 요약표 포함 방식
              </label>
              <select
                id="summary-placement"
                value={settings.summaryPlacement}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    summaryPlacement: e.target.value as SummaryPlacement,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                <option value="last-page-bottom">마지막 페이지 하단에 요약 포함</option>
                <option value="separate-page">합계 요약표 별지 페이지 추가</option>
                <option value="none">요약표 미포함</option>
              </select>
            </div>

            {/* Header Info */}
            <div className="border-t border-slate-200 pt-4">
              <label className="mb-3 inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={header.enabled}
                  onChange={(e) =>
                    setHeader((h) => ({ ...h, enabled: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-600"
                />
                상단 문서 헤더 표시 (제목·부서·작성자·제출일)
              </label>

              {header.enabled && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={header.title}
                      onChange={(e) =>
                        setHeader((h) => ({ ...h, title: e.target.value }))
                      }
                      placeholder="문서 제목 (예: 2026년 12월 출장 경비 증빙)"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                    />
                  </div>
                  <input
                    type="text"
                    value={header.department}
                    onChange={(e) =>
                      setHeader((h) => ({ ...h, department: e.target.value }))
                    }
                    placeholder="부서 (선택)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                  <input
                    type="text"
                    value={header.author}
                    onChange={(e) =>
                      setHeader((h) => ({ ...h, author: e.target.value }))
                    }
                    placeholder="작성자 (선택)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[11px] font-medium text-slate-500">
                      제출일
                    </label>
                    <input
                      type="date"
                      value={header.submittedDate}
                      onChange={(e) =>
                        setHeader((h) => ({ ...h, submittedDate: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Receipt Totals & Search */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 sm:text-base">
                <Calculator className="h-4 w-4 text-brand-600" />
                3. 영수증 목록·금액 합산 ({receipts.length}장)
              </h2>
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block">전체 합계</span>
                <span className="text-lg font-extrabold text-brand-700">
                  {formatKRW(allTotals.grandTotal)}원
                </span>
              </div>
            </div>

            {/* Category Subtotals */}
            {allTotals.categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-50 p-3">
                {allTotals.categories.map((cat) => (
                  <span
                    key={cat.category}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                  >
                    {cat.category} ({cat.count})
                    <strong className="text-brand-700">{formatKRW(cat.total)}원</strong>
                  </span>
                ))}
              </div>
            )}

            {/* Search & Category Filter */}
            {receipts.length > 0 && (
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="상호명, 메모, 카테고리로 검색..."
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </div>
                <select
                  aria-label="카테고리 필터"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {isFiltered && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-900">
                <span>
                  검색 결과 <strong>{filteredReceipts.length}건</strong> · 소계{" "}
                  <strong>{formatKRW(filteredTotals.grandTotal)}원</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCategoryFilter("전체");
                  }}
                  className="font-semibold text-brand-700 underline"
                >
                  필터 초기화
                </button>
              </div>
            )}

            {/* Receipt Cards */}
            {receipts.length === 0 ? (
              <p className="rounded-xl bg-slate-50 py-8 text-center text-xs text-slate-500 sm:text-sm">
                아직 업로드한 영수증이 없습니다. 위에서 사진을 추가하거나{" "}
                <button
                  type="button"
                  onClick={handleAddSamples}
                  className="font-semibold text-brand-600 underline"
                >
                  샘플 5장 체험
                </button>
                을 눌러 바로 확인해 보세요.
              </p>
            ) : filteredReceipts.length === 0 ? (
              <p className="rounded-xl bg-slate-50 py-6 text-center text-xs text-slate-500">
                검색 조건에 맞는 영수증이 없습니다.
              </p>
            ) : (
              <ul className="space-y-3">
                {filteredReceipts.map((item) => {
                  const realIndex = receipts.findIndex((r) => r.id === item.id);
                  return (
                    <li
                      key={item.id}
                      draggable={!isFiltered}
                      onDragStart={() => setDraggedItemId(item.id)}
                      onDragOver={(e) => {
                        if (!isFiltered) e.preventDefault();
                      }}
                      onDrop={() => {
                        if (!isFiltered && draggedItemId) {
                          reorderByDrop(draggedItemId, item.id);
                        }
                        setDraggedItemId(null);
                      }}
                      onDragEnd={() => setDraggedItemId(null)}
                      className={`rounded-xl border bg-slate-50/70 p-3 transition ${
                        draggedItemId === item.id
                          ? "border-brand-500 bg-blue-50 opacity-75"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex gap-3">
                        {/* Thumbnail */}
                        <div className="flex shrink-0 flex-col items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="group relative h-20 w-16 overflow-hidden rounded-lg border border-slate-300 bg-white"
                            title="확대 미리보기"
                          >
                            <img
                              src={item.previewUrl}
                              alt={item.merchant || item.fileName}
                              className="h-full w-full object-contain transition-transform"
                              style={{ transform: `rotate(${item.rotation}deg)` }}
                            />
                            <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 text-white opacity-0 transition group-hover:bg-slate-900/40 group-hover:opacity-100">
                              <ZoomIn className="h-4 w-4" />
                            </span>
                          </button>
                          <span className="text-[10px] font-bold text-slate-500">
                            #{realIndex + 1}
                          </span>
                        </div>

                        {/* Fields */}
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-1">
                              {!isFiltered && (
                                <GripVertical
                                  className="h-4 w-4 shrink-0 cursor-grab text-slate-400"
                                  aria-label="드래그하여 순서 변경"
                                />
                              )}
                              <span className="truncate text-xs font-medium text-slate-500">
                                {item.fileName} ({formatFileSize(item.sizeBytes)})
                              </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                disabled={realIndex === 0 || isFiltered}
                                onClick={() => moveItem(realIndex, -1)}
                                aria-label="위로 이동"
                                className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={realIndex === receipts.length - 1 || isFiltered}
                                onClick={() => moveItem(realIndex, 1)}
                                aria-label="아래로 이동"
                                className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => rotateItem(item.id)}
                                aria-label="90도 회전"
                                title="90° 회전"
                                className="rounded p-1 text-slate-500 hover:bg-white hover:text-brand-600"
                              >
                                <RotateCw className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteItem(item.id)}
                                aria-label="삭제"
                                title="삭제"
                                className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={item.merchant}
                              onChange={(e) =>
                                updateItem(item.id, { merchant: e.target.value })
                              }
                              placeholder="상호명 (선택)"
                              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
                            />
                            <input
                              type="text"
                              inputMode="numeric"
                              value={item.amount !== null ? formatKRW(item.amount) : ""}
                              onChange={(e) =>
                                updateItem(item.id, {
                                  amount: parseAmountInput(e.target.value),
                                })
                              }
                              placeholder="금액 (원, 숫자만)"
                              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-right text-xs font-semibold text-brand-700 focus:border-brand-500 focus:outline-none"
                            />
                            <input
                              type="date"
                              value={item.date}
                              onChange={(e) =>
                                updateItem(item.id, { date: e.target.value })
                              }
                              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
                            />
                            <select
                              value={item.category}
                              onChange={(e) =>
                                updateItem(item.id, { category: e.target.value })
                              }
                              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
                            >
                              {SITE_CONFIG.defaultCategories.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>

                          <input
                            type="text"
                            value={item.memo}
                            onChange={(e) =>
                              updateItem(item.id, { memo: e.target.value })
                            }
                            placeholder="메모 (예: 팀 점심, 고객 미팅)"
                            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right Live A4 Preview Column */}
        <div className="space-y-4 lg:col-span-6 lg:sticky lg:top-20">
          {/* Action Toolbar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="text-xs text-slate-600">
              <strong className="text-slate-900">A4 미리보기</strong> · 총{" "}
              <strong className="text-brand-700">{pageChunks.length}페이지</strong>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isExporting || receipts.length === 0}
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Printer className="h-4 w-4" />
                A4 인쇄
              </button>
              <button
                type="button"
                disabled={isExporting || receipts.length === 0}
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    생성 중...
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" />
                    PDF 다운로드
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Printable A4 Sheets */}
          <div className="print-area space-y-6 rounded-2xl border border-slate-200 bg-slate-100/80 p-3 sm:p-5">
            {pageChunks.map((chunk) => (
              <A4PreviewSheet
                key={`${chunk.type}-${chunk.pageNumber}`}
                chunk={chunk}
                allItems={receipts}
                header={header}
                settings={settings}
                isExporting={isExporting}
                onDownloadPage={handleDownloadPageImage}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Zoom Modal */}
      <ReceiptPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onRotate={rotateItem}
      />
    </div>
  );
}
