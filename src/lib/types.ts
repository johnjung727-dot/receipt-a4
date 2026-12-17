export type GridLayoutCount = 1 | 2 | 4 | 6 | 8 | 9;

export type SummaryPlacement = "none" | "last-page-bottom" | "separate-page";

export type RotationDegree = 0 | 90 | 180 | 270;

export interface ReceiptItem {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl: string;
  rotation: RotationDegree;
  merchant: string;
  date: string;
  amount: number | null;
  category: string;
  memo: string;
  naturalWidth: number;
  naturalHeight: number;
  addedAt: number;
}

export interface ReceiptMetadataBackup {
  merchant: string;
  date: string;
  amount: number | null;
  category: string;
  memo: string;
  rotation: RotationDegree;
  fileName: string;
}

export interface DocumentHeader {
  enabled: boolean;
  title: string;
  author: string;
  department: string;
  submittedDate: string;
}

export interface LayoutSettings {
  perPage: GridLayoutCount;
  marginMm: number; // 6 ~ 20mm
  gapMm: number; // 2 ~ 10mm
  showBorder: boolean;
  showCaption: boolean;
  summaryPlacement: SummaryPlacement;
}

export interface StoredDraftState {
  version: 1;
  savedAt: string;
  header: DocumentHeader;
  settings: LayoutSettings;
  receiptMeta: ReceiptMetadataBackup[];
}

export interface A4PageChunk {
  pageNumber: number;
  totalPages: number;
  type: "receipts" | "summary";
  items: ReceiptItem[];
  showInlineSummary: boolean;
}

export interface GridSpec {
  cols: number;
  rows: number;
}

export interface CategorySummaryRow {
  category: string;
  count: number;
  total: number;
}
