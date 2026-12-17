import { ReceiptItem, CategorySummaryRow } from "./types";

export function formatKRW(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return safe.toLocaleString("ko-KR");
}

export function parseAmountInput(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed)) return null;
  return Math.min(parsed, 999_999_999_999);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function sanitizeFileName(name: string, fallback = "영수증_A4_증빙"): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, 60);
  return cleaned || fallback;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function calculateTotals(items: ReceiptItem[]): {
  grandTotal: number;
  pricedCount: number;
  unpricedCount: number;
  categories: CategorySummaryRow[];
} {
  let grandTotal = 0;
  let pricedCount = 0;
  let unpricedCount = 0;
  const map = new Map<string, { count: number; total: number }>();

  for (const item of items) {
    const hasAmount = item.amount !== null && Number.isFinite(item.amount);
    const val = hasAmount ? Math.round(item.amount as number) : 0;
    if (hasAmount) {
      grandTotal += val;
      pricedCount += 1;
    } else {
      unpricedCount += 1;
    }

    const cat = item.category.trim() || "미분류";
    const prev = map.get(cat) || { count: 0, total: 0 };
    map.set(cat, { count: prev.count + 1, total: prev.total + val });
  }

  const categories: CategorySummaryRow[] = Array.from(map.entries())
    .map(([category, info]) => ({
      category,
      count: info.count,
      total: info.total,
    }))
    .sort((a, b) => b.total - a.total || b.count - a.count);

  return { grandTotal, pricedCount, unpricedCount, categories };
}

export function filterReceipts(items: ReceiptItem[], query: string, categoryFilter: string): ReceiptItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (categoryFilter && categoryFilter !== "전체") {
      const cat = item.category.trim() || "미분류";
      if (cat !== categoryFilter) return false;
    }
    if (!q) return true;
    const haystack = [item.merchant, item.memo, item.category, item.date, item.fileName]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function createReceiptId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `rcpt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
