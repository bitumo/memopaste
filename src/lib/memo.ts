// ── Types ─────────────────────────────────────────────────────────────────────

export type MemoType = 'text' | 'markdown' | 'code';

export interface Memo {
  id: string;
  content: string;
  type: MemoType;
  updatedAt: number;
  language?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

export const TYPE_LABELS: Record<MemoType, string> = {
  text: 'Plain Text',
  markdown: 'Markdown',
  code: 'Code',
};

export const CODE_LANGS = [
  'javascript', 'typescript', 'python', 'rust', 'go',
  'java', 'c', 'c++', 'css', 'html', 'json', 'sql', 'bash', 'other',
];

// ── Utilities ─────────────────────────────────────────────────────────────────

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

// ── IndexedDB ─────────────────────────────────────────────────────────────────

const DB_NAME = 'memopaste';
const DB_VERSION = 1;
const STORE_NAME = 'memos';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMemo(memo: Memo): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(memo);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllMemos(): Promise<Memo[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result as Memo[]);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteMemo(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
