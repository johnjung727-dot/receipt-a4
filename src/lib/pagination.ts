import { A4PageChunk, GridLayoutCount, GridSpec, ReceiptItem, SummaryPlacement } from "./types";

export const GRID_SPECS: Record<GridLayoutCount, GridSpec> = {
  1: { cols: 1, rows: 1 },
  2: { cols: 1, rows: 2 },
  4: { cols: 2, rows: 2 },
  6: { cols: 2, rows: 3 },
  8: { cols: 2, rows: 4 },
  9: { cols: 3, rows: 3 },
};

export function getGridSpec(perPage: GridLayoutCount): GridSpec {
  return GRID_SPECS[perPage] || { cols: 2, rows: 2 };
}

export function paginateReceipts(
  items: ReceiptItem[],
  perPage: GridLayoutCount,
  summaryPlacement: SummaryPlacement
): A4PageChunk[] {
  if (items.length === 0) {
    return [
      {
        pageNumber: 1,
        totalPages: 1,
        type: "receipts",
        items: [],
        showInlineSummary: false,
      },
    ];
  }

  const rawChunks: A4PageChunk[] = [];
  for (let i = 0; i < items.length; i += perPage) {
    const slice = items.slice(i, i + perPage);
    rawChunks.push({
      pageNumber: rawChunks.length + 1,
      totalPages: 0,
      type: "receipts",
      items: slice,
      showInlineSummary: false,
    });
  }

  if (summaryPlacement === "last-page-bottom" && rawChunks.length > 0) {
    rawChunks[rawChunks.length - 1].showInlineSummary = true;
  } else if (summaryPlacement === "separate-page") {
    rawChunks.push({
      pageNumber: rawChunks.length + 1,
      totalPages: 0,
      type: "summary",
      items: [],
      showInlineSummary: false,
    });
  }

  const total = rawChunks.length;
  return rawChunks.map((chunk, idx) => ({
    ...chunk,
    pageNumber: idx + 1,
    totalPages: total,
  }));
}
