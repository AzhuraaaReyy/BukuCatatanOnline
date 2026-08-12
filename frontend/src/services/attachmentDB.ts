/**
 * attachmentDB.ts
 * Stores file attachment blobs in IndexedDB for notes.
 * No localStorage quota issues — supports PDF, Word, Excel, etc.
 */

const DB_NAME = "bco_attachments";
const DB_VERSION = 1;
const STORE_NAME = "attachments";

interface AttachmentRecord {
  id: number;
  note_id: number;
  original_name: string;
  mime_type: string;
  size: number;
  blob: Blob;
  created_at: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
      store.createIndex("note_id", "note_id", { unique: false });
      // user_id index removed because attachments are scoped by note only
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const attachmentDB = {
  async save(noteId: number, file: File): Promise<AttachmentRecord> {
    const db = await openDB();
    const id = Date.now() + Math.floor(Math.random() * 9999);
    const record: AttachmentRecord = {
      id,
      note_id: noteId,
      original_name: file.name,
      mime_type: file.type || "application/octet-stream",
      size: file.size,
      blob: file,
      created_at: new Date().toISOString(),
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);
      req.onsuccess = () => resolve(record);
      req.onerror = () => reject(req.error);
    });
  },

  async getByNoteId(noteId: number): Promise<AttachmentRecord[]> {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const index = store.index("note_id");
      const req = index.getAll(noteId);
      req.onsuccess = () => {
        const results = req.result as AttachmentRecord[];
        resolve(results.sort((a, b) => b.id - a.id));
      };
      req.onerror = () => resolve([]);
    });
  },

  async getBlobUrl(id: number): Promise<string | null> {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => {
        if (req.result) {
          resolve(URL.createObjectURL(req.result.blob));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  },

  async delete(id: number): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  },
};

export type { AttachmentRecord };

/** Get icon emoji for a MIME type */
export function getFileIcon(mimeType: string, fileName: string): string {
  if (mimeType.includes("pdf") || fileName.endsWith(".pdf")) return "📄";
  if (
    mimeType.includes("word") ||
    fileName.endsWith(".doc") ||
    fileName.endsWith(".docx")
  )
    return "📝";
  if (
    mimeType.includes("excel") ||
    mimeType.includes("spreadsheet") ||
    fileName.endsWith(".xls") ||
    fileName.endsWith(".xlsx")
  )
    return "📊";
  if (
    mimeType.includes("powerpoint") ||
    mimeType.includes("presentation") ||
    fileName.endsWith(".ppt") ||
    fileName.endsWith(".pptx")
  )
    return "📽️";
  if (mimeType.includes("text") || fileName.endsWith(".txt")) return "📃";
  if (mimeType.includes("zip") || mimeType.includes("rar")) return "🗜️";
  if (mimeType.includes("image")) return "🖼️";
  return "📁";
}

/** Format bytes to readable size */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
