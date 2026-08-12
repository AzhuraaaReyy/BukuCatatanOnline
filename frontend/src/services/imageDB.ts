/**
 * imageDB.ts
 * Stores image blobs in IndexedDB (unlimited storage, no quota issues)
 * Notes only store small reference IDs like: ![caption](idb://12345)
 */

const DB_NAME = 'bco_images';
const DB_VERSION = 1;
const STORE_NAME = 'images';

interface ImageRecord {
  id: number;
  blob: Blob;
  original_name: string;
  mime_type: string;
  created_at: string;
}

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

export const imageDB = {
  /** Save a compressed image blob and return its ID */
  async save(file: File): Promise<number> {
    const db = await openDB();
    const id = Date.now() + Math.floor(Math.random() * 9999);
    const compressed = await compressToBlob(file);

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: ImageRecord = {
        id,
        blob: compressed,
        original_name: file.name,
        mime_type: 'image/webp',
        created_at: new Date().toISOString(),
      };
      const req = store.put(record);
      req.onsuccess = () => resolve(id);
      req.onerror = () => reject(req.error);
    });
  },

  /** Get a blob URL for an image ID (revoke after use if needed) */
  async getBlobUrl(id: number): Promise<string | null> {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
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

  /** Get original filename for an ID */
  async getOriginalName(id: number): Promise<string> {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result?.original_name || 'gambar');
      req.onerror = () => resolve('gambar');
    });
  },

  /** Delete an image by ID */
  async delete(id: number): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  },
};

/** Compress a File to a WebP Blob (max 900px width, quality 0.65) */
function compressToBlob(file: File, maxWidth = 900, quality = 0.65): Promise<Blob> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => resolve(blob || new Blob([file])),
          'image/webp',
          quality
        );
      };
      img.onerror = () => resolve(new Blob([file]));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => resolve(new Blob([file]));
    reader.readAsDataURL(file);
  });
}
