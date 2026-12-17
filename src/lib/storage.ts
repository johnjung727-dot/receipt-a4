import { DocumentHeader, LayoutSettings, ReceiptItem, StoredDraftState } from "./types";

const STORAGE_KEY = "receipt-a4:draft:v1";
const AUTO_SAVE_KEY = "receipt-a4:autosave-enabled:v1";

export function readAutoSavePreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(AUTO_SAVE_KEY);
    if (raw === null) return true;
    return raw === "true";
  } catch {
    return false;
  }
}

export function writeAutoSavePreference(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTO_SAVE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function saveDraftToStorage(
  header: DocumentHeader,
  settings: LayoutSettings,
  items: ReceiptItem[]
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredDraftState = {
      version: 1,
      savedAt: new Date().toISOString(),
      header,
      settings,
      receiptMeta: items.map((item) => ({
        merchant: item.merchant,
        date: item.date,
        amount: item.amount,
        category: item.category,
        memo: item.memo,
        rotation: item.rotation,
        fileName: item.fileName,
      })),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDraftFromStorage(): StoredDraftState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDraftState>;
    if (parsed.version !== 1 || !parsed.header || !parsed.settings) {
      return null;
    }
    return {
      version: 1,
      savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : "",
      header: parsed.header,
      settings: parsed.settings,
      receiptMeta: Array.isArray(parsed.receiptMeta) ? parsed.receiptMeta : [],
    };
  } catch {
    return null;
  }
}

export function clearDraftStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
