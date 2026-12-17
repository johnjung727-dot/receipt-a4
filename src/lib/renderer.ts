import { jsPDF } from "jspdf";
import { A4PageChunk, DocumentHeader, LayoutSettings, ReceiptItem } from "./types";
import { calculateTotals, formatKRW, sanitizeFileName } from "./format";
import { getGridSpec } from "./pagination";

// A4 at 180 DPI: 1488 x 2105 px (crisp print quality with fast browser export)
const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PX_PER_MM = 7.0866; // ~180 DPI
const CANVAS_W = Math.round(A4_WIDTH_MM * PX_PER_MM); // 1488
const CANVAS_H = Math.round(A4_HEIGHT_MM * PX_PER_MM); // 2105

const FONT_STACK =
  '"Noto Sans KR", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("이미지를 불러오지 못했습니다."));
    img.src = src;
  });
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (!text) return "";
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 0 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return result ? `${result}…` : "";
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  header: DocumentHeader,
  marginPx: number,
  contentW: number,
  pageNumber: number,
  totalPages: number
): number {
  let y = marginPx;
  if (!header.enabled) {
    ctx.fillStyle = "#64748b";
    ctx.font = `500 20px ${FONT_STACK}`;
    ctx.textAlign = "right";
    ctx.fillText(`${pageNumber} / ${totalPages}`, marginPx + contentW, y + 18);
    ctx.textAlign = "left";
    return y + 32;
  }

  // Title row
  ctx.fillStyle = "#0f172a";
  ctx.font = `700 36px ${FONT_STACK}`;
  ctx.textAlign = "left";
  ctx.fillText(
    truncateText(ctx, header.title.trim() || "영수증 증빙 자료", contentW - 140),
    marginPx,
    y + 34
  );

  ctx.fillStyle = "#475569";
  ctx.font = `600 20px ${FONT_STACK}`;
  ctx.textAlign = "right";
  ctx.fillText(`${pageNumber} / ${totalPages} 페이지`, marginPx + contentW, y + 30);
  ctx.textAlign = "left";

  y += 50;

  // Meta bar
  const metaParts: string[] = [];
  if (header.department.trim()) metaParts.push(`부서: ${header.department.trim()}`);
  if (header.author.trim()) metaParts.push(`작성자: ${header.author.trim()}`);
  if (header.submittedDate.trim()) metaParts.push(`제출일: ${header.submittedDate.trim()}`);

  if (metaParts.length > 0) {
    ctx.fillStyle = "#475569";
    ctx.font = `400 21px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, metaParts.join("   |   "), contentW), marginPx, y + 20);
    y += 32;
  }

  // Divider line
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(marginPx, y + 8);
  ctx.lineTo(marginPx + contentW, y + 8);
  ctx.stroke();

  return y + 26;
}

function drawInlineSummary(
  ctx: CanvasRenderingContext2D,
  allItems: ReceiptItem[],
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const totals = calculateTotals(allItems);

  // Box background
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = "#0f172a";
  ctx.font = `700 22px ${FONT_STACK}`;
  ctx.fillText("합계 요약", x + 22, y + 34);

  ctx.textAlign = "right";
  ctx.fillStyle = "#1d4ed8";
  ctx.font = `700 26px ${FONT_STACK}`;
  ctx.fillText(
    `총 ${allItems.length}건 · ${formatKRW(totals.grandTotal)}원`,
    x + w - 22,
    y + 34
  );
  ctx.textAlign = "left";

  // Horizontal divider
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 48);
  ctx.lineTo(x + w - 20, y + 48);
  ctx.stroke();

  // Category chips (up to 6 visible compactly)
  const cats = totals.categories.slice(0, 6);
  const colCount = Math.min(3, Math.max(1, cats.length));
  const colW = (w - 44) / colCount;
  let rowY = y + 78;
  cats.forEach((cat, idx) => {
    const col = idx % colCount;
    if (idx > 0 && col === 0) rowY += 32;
    if (rowY > y + h - 14) return;
    const cx = x + 22 + col * colW;
    const label = `${cat.category} (${cat.count}건): ${formatKRW(cat.total)}원`;
    ctx.fillStyle = "#334155";
    ctx.font = `500 19px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, label, colW - 14), cx, rowY);
  });

  if (totals.categories.length > 6) {
    ctx.fillStyle = "#64748b";
    ctx.font = `400 17px ${FONT_STACK}`;
    ctx.fillText(`외 ${totals.categories.length - 6}개 카테고리`, x + 22, y + h - 14);
  }
}

function drawFullSummaryPage(
  ctx: CanvasRenderingContext2D,
  allItems: ReceiptItem[],
  marginPx: number,
  startY: number,
  contentW: number,
  bottomY: number
): void {
  const totals = calculateTotals(allItems);
  let y = startY + 10;

  // Title banner
  ctx.fillStyle = "#eff6ff";
  ctx.fillRect(marginPx, y, contentW, 108);
  ctx.strokeStyle = "#bfdbfe";
  ctx.lineWidth = 2;
  ctx.strokeRect(marginPx, y, contentW, 108);

  ctx.fillStyle = "#1e3a8a";
  ctx.font = `700 28px ${FONT_STACK}`;
  ctx.fillText("영수증 경비 합계 요약표 (별지)", marginPx + 28, y + 46);

  ctx.fillStyle = "#334155";
  ctx.font = `500 21px ${FONT_STACK}`;
  ctx.fillText(
    `총 첨부 ${allItems.length}건 (금액 입력 ${totals.pricedCount}건 / 미입력 ${totals.unpricedCount}건)`,
    marginPx + 28,
    y + 82
  );

  ctx.textAlign = "right";
  ctx.fillStyle = "#1d4ed8";
  ctx.font = `700 34px ${FONT_STACK}`;
  ctx.fillText(`${formatKRW(totals.grandTotal)}원`, marginPx + contentW - 28, y + 66);
  ctx.textAlign = "left";

  y += 140;

  // Category subtotal table
  ctx.fillStyle = "#0f172a";
  ctx.font = `700 24px ${FONT_STACK}`;
  ctx.fillText("1. 카테고리별 소계", marginPx, y);
  y += 18;

  const catCols = [contentW * 0.45, contentW * 0.2, contentW * 0.35];
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(marginPx, y, contentW, 44);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(marginPx, y, contentW, 44);

  ctx.fillStyle = "#334155";
  ctx.font = `700 20px ${FONT_STACK}`;
  ctx.fillText("카테고리", marginPx + 18, y + 29);
  ctx.textAlign = "right";
  ctx.fillText("건수", marginPx + catCols[0] + catCols[1] - 18, y + 29);
  ctx.fillText("소계 (원)", marginPx + contentW - 18, y + 29);
  ctx.textAlign = "left";
  y += 44;

  const maxCatRows = Math.min(totals.categories.length, 12);
  for (let i = 0; i < maxCatRows; i += 1) {
    const row = totals.categories[i];
    ctx.strokeStyle = "#e2e8f0";
    ctx.strokeRect(marginPx, y, contentW, 40);
    ctx.fillStyle = "#0f172a";
    ctx.font = `400 20px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, row.category, catCols[0] - 28), marginPx + 18, y + 27);
    ctx.textAlign = "right";
    ctx.fillText(`${row.count}건`, marginPx + catCols[0] + catCols[1] - 18, y + 27);
    ctx.fillText(formatKRW(row.total), marginPx + contentW - 18, y + 27);
    ctx.textAlign = "left";
    y += 40;
  }

  // Total row
  ctx.fillStyle = "#eff6ff";
  ctx.fillRect(marginPx, y, contentW, 44);
  ctx.strokeStyle = "#93c5fd";
  ctx.strokeRect(marginPx, y, contentW, 44);
  ctx.fillStyle = "#1e3a8a";
  ctx.font = `700 20px ${FONT_STACK}`;
  ctx.fillText("합계", marginPx + 18, y + 29);
  ctx.textAlign = "right";
  ctx.fillText(`${allItems.length}건`, marginPx + catCols[0] + catCols[1] - 18, y + 29);
  ctx.fillText(`${formatKRW(totals.grandTotal)}원`, marginPx + contentW - 18, y + 29);
  ctx.textAlign = "left";
  y += 80;

  // Itemized list
  if (y + 100 < bottomY) {
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 24px ${FONT_STACK}`;
    ctx.fillText("2. 영수증 상세 내역", marginPx, y);
    y += 18;

    const cNo = 60;
    const cDate = 150;
    const cCat = 155;
    const cAmt = 175;
    const cMerchant = contentW - cNo - cDate - cCat - cAmt;

    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(marginPx, y, contentW, 42);
    ctx.strokeStyle = "#cbd5e1";
    ctx.strokeRect(marginPx, y, contentW, 42);

    ctx.fillStyle = "#334155";
    ctx.font = `700 18px ${FONT_STACK}`;
    ctx.fillText("No.", marginPx + 12, y + 27);
    ctx.fillText("결제일", marginPx + cNo + 8, y + 27);
    ctx.fillText("상호명 / 메모", marginPx + cNo + cDate + 8, y + 27);
    ctx.fillText("카테고리", marginPx + cNo + cDate + cMerchant + 8, y + 27);
    ctx.textAlign = "right";
    ctx.fillText("금액 (원)", marginPx + contentW - 12, y + 27);
    ctx.textAlign = "left";
    y += 42;

    for (let i = 0; i < allItems.length; i += 1) {
      if (y + 38 > bottomY - 36) {
        ctx.fillStyle = "#64748b";
        ctx.font = `400 18px ${FONT_STACK}`;
        ctx.fillText(
          `※ 공간 관계상 외 ${allItems.length - i}건은 앞 페이지 영수증 캡션을 참고하세요.`,
          marginPx + 8,
          y + 24
        );
        break;
      }
      const item = allItems[i];
      ctx.strokeStyle = "#e2e8f0";
      ctx.strokeRect(marginPx, y, contentW, 38);
      ctx.fillStyle = "#0f172a";
      ctx.font = `400 17px ${FONT_STACK}`;
      ctx.fillText(String(i + 1), marginPx + 12, y + 25);
      ctx.fillText(item.date || "-", marginPx + cNo + 8, y + 25);
      const label = [item.merchant || item.fileName, item.memo].filter(Boolean).join(" · ");
      ctx.fillText(truncateText(ctx, label, cMerchant - 18), marginPx + cNo + cDate + 8, y + 25);
      ctx.fillText(
        truncateText(ctx, item.category || "미분류", cCat - 16),
        marginPx + cNo + cDate + cMerchant + 8,
        y + 25
      );
      ctx.textAlign = "right";
      ctx.fillText(
        item.amount !== null ? formatKRW(item.amount) : "-",
        marginPx + contentW - 12,
        y + 25
      );
      ctx.textAlign = "left";
      y += 38;
    }
  }
}

export async function renderPageToCanvas(
  chunk: A4PageChunk,
  allItems: ReceiptItem[],
  header: DocumentHeader,
  settings: LayoutSettings
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 컨텍스트를 생성할 수 없습니다.");

  // White paper background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const marginPx = Math.round(settings.marginMm * PX_PER_MM);
  const gapPx = Math.round(settings.gapMm * PX_PER_MM);
  const contentW = CANVAS_W - marginPx * 2;
  const bottomY = CANVAS_H - marginPx;

  const contentStartY = drawHeader(
    ctx,
    header,
    marginPx,
    contentW,
    chunk.pageNumber,
    chunk.totalPages
  );

  // Footer note
  ctx.fillStyle = "#94a3b8";
  ctx.font = `400 16px ${FONT_STACK}`;
  ctx.textAlign = "center";
  ctx.fillText(
    "영수증A4로 브라우저에서 생성됨 · 최종 세무/회계 증빙 검수 책임은 사용자에게 있습니다.",
    CANVAS_W / 2,
    CANVAS_H - Math.max(18, marginPx * 0.45)
  );
  ctx.textAlign = "left";

  const availableH = bottomY - contentStartY - 18;

  if (chunk.type === "summary") {
    drawFullSummaryPage(ctx, allItems, marginPx, contentStartY, contentW, bottomY - 18);
    return canvas;
  }

  const inlineSummaryH = chunk.showInlineSummary ? 148 : 0;
  const gridH = chunk.showInlineSummary ? availableH - inlineSummaryH - 22 : availableH;

  const { cols, rows } = getGridSpec(settings.perPage);
  const cellW = (contentW - gapPx * (cols - 1)) / cols;
  const cellH = (gridH - gapPx * (rows - 1)) / rows;

  const captionH = settings.showCaption ? (settings.perPage >= 8 ? 50 : 62) : 0;

  // Preload images in parallel
  const loadedImages = await Promise.all(
    chunk.items.map(async (item) => {
      try {
        return await loadImage(item.previewUrl);
      } catch {
        return null;
      }
    })
  );

  const globalStartIdx = allItems.findIndex((it) => it.id === chunk.items[0]?.id);

  chunk.items.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cellX = marginPx + col * (cellW + gapPx);
    const cellY = contentStartY + row * (cellH + gapPx);

    // Cell border/background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cellX, cellY, cellW, cellH);
    if (settings.showBorder) {
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(cellX, cellY, cellW, cellH);
    }

    const pad = 10;
    const imgBoxX = cellX + pad;
    const imgBoxY = cellY + pad;
    const imgBoxW = Math.max(20, cellW - pad * 2);
    const imgBoxH = Math.max(20, cellH - captionH - pad * 2);

    const img = loadedImages[idx];
    if (img) {
      const rot = item.rotation || 0;
      const isSwapped = rot === 90 || rot === 270;
      const drawSrcW = isSwapped ? img.naturalHeight : img.naturalWidth;
      const drawSrcH = isSwapped ? img.naturalWidth : img.naturalHeight;

      const scale = Math.min(imgBoxW / drawSrcW, imgBoxH / drawSrcH);
      const renderedW = img.naturalWidth * scale;
      const renderedH = img.naturalHeight * scale;

      ctx.save();
      ctx.beginPath();
      ctx.rect(imgBoxX, imgBoxY, imgBoxW, imgBoxH);
      ctx.clip();

      ctx.translate(imgBoxX + imgBoxW / 2, imgBoxY + imgBoxH / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.drawImage(img, -renderedW / 2, -renderedH / 2, renderedW, renderedH);
      ctx.restore();
    } else {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(imgBoxX, imgBoxY, imgBoxW, imgBoxH);
      ctx.fillStyle = "#64748b";
      ctx.font = `500 18px ${FONT_STACK}`;
      ctx.textAlign = "center";
      ctx.fillText("이미지 로드 실패", imgBoxX + imgBoxW / 2, imgBoxY + imgBoxH / 2);
      ctx.textAlign = "left";
    }

    if (settings.showCaption) {
      const capY = cellY + cellH - captionH;
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(cellX + 1, capY, cellW - 2, captionH - 1);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cellX, capY);
      ctx.lineTo(cellX + cellW, capY);
      ctx.stroke();

      const seq = globalStartIdx >= 0 ? globalStartIdx + idx + 1 : idx + 1;
      const titleLine = `#${seq} ${item.merchant || item.fileName}`;
      const fontSize = settings.perPage >= 8 ? 15 : 17;
      ctx.fillStyle = "#0f172a";
      ctx.font = `600 ${fontSize}px ${FONT_STACK}`;
      ctx.fillText(
        truncateText(ctx, titleLine, cellW - 20),
        cellX + 10,
        capY + (settings.perPage >= 8 ? 20 : 24)
      );

      const details: string[] = [];
      if (item.date) details.push(item.date);
      if (item.category) details.push(item.category);
      if (item.amount !== null) details.push(`${formatKRW(item.amount)}원`);
      const detailLine = details.join(" · ") || "금액 미입력";

      ctx.fillStyle = item.amount !== null ? "#1d4ed8" : "#64748b";
      ctx.font = `500 ${settings.perPage >= 8 ? 14 : 16}px ${FONT_STACK}`;
      ctx.fillText(
        truncateText(ctx, detailLine, cellW - 20),
        cellX + 10,
        capY + (settings.perPage >= 8 ? 40 : 48)
      );
    }
  });

  if (chunk.showInlineSummary) {
    drawInlineSummary(
      ctx,
      allItems,
      marginPx,
      contentStartY + gridH + 22,
      contentW,
      inlineSummaryH
    );
  }

  return canvas;
}

function triggerDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadPageAsImage(
  chunk: A4PageChunk,
  allItems: ReceiptItem[],
  header: DocumentHeader,
  settings: LayoutSettings,
  format: "png" | "jpeg"
): Promise<void> {
  const canvas = await renderPageToCanvas(chunk, allItems, header, settings);
  const mime = format === "png" ? "image/png" : "image/jpeg";
  const quality = format === "jpeg" ? 0.92 : undefined;
  const dataUrl = canvas.toDataURL(mime, quality);
  const baseName = sanitizeFileName(header.title || "영수증_A4_증빙");
  const ext = format === "png" ? "png" : "jpg";
  triggerDownload(dataUrl, `${baseName}_p${chunk.pageNumber}.${ext}`);
}

export async function downloadAllPagesAsPdf(
  chunks: A4PageChunk[],
  allItems: ReceiptItem[],
  header: DocumentHeader,
  settings: LayoutSettings
): Promise<void> {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  for (let i = 0; i < chunks.length; i += 1) {
    const canvas = await renderPageToCanvas(chunks[i], allItems, header, settings);
    const imgData = canvas.toDataURL("image/jpeg", 0.92);
    if (i > 0) pdf.addPage("a4", "portrait");
    pdf.addImage(imgData, "JPEG", 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, "FAST");
  }

  const baseName = sanitizeFileName(header.title || "영수증_A4_증빙");
  pdf.save(`${baseName}.pdf`);
}
