/**
 * InlineImage.tsx
 * Renders a single inline image stored in IndexedDB.
 * Parses the idb://ID format inserted by the editor.
 */
import { useState, useEffect } from 'react';
import { imageDB } from '../../services/imageDB';

interface InlineImageProps {
  imageId: number;
  caption: string;
  onDelete?: (imageId: number) => void;
}

export function InlineImage({ imageId, caption, onDelete }: InlineImageProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    let url: string | null = null;
    imageDB.getBlobUrl(imageId).then((u) => {
      url = u;
      setSrc(u);
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageId]);

  if (!src) {
    return (
      <div className="my-4 h-24 rounded-xl bg-slate-100 animate-pulse flex items-center justify-center text-slate-400 text-xs">
        Memuat gambar...
      </div>
    );
  }

  return (
    <>
      <div className="my-4 rounded-xl overflow-hidden border border-blue-100 bg-slate-900/5 p-2 max-w-2xl shadow-sm group relative">
        <img
          src={src}
          alt={caption}
          className="w-full max-h-[500px] object-contain rounded-lg cursor-zoom-in"
          onClick={() => setLightbox(true)}
        />
        {caption && caption !== 'gambar' && (
          <p className="text-center text-xs text-slate-500 mt-2 font-medium">📷 {caption}</p>
        )}
        {onDelete && (
          <button
            onClick={() => {
              if (confirm('Hapus gambar ini dari catatan?')) {
                imageDB.delete(imageId);
                onDelete(imageId);
              }
            }}
            className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
            title="Hapus Gambar"
          >
            ✕
          </button>
        )}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightbox(false)}
        >
          <img
            src={src}
            alt={caption}
            className="max-h-[92vh] max-w-full object-contain rounded-xl shadow-float"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 text-white text-2xl font-bold hover:text-blue-200 w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center"
          >
            ✕
          </button>
          <a
            href={src}
            download={caption || 'gambar'}
            onClick={(e) => e.stopPropagation()}
            className="absolute top-4 left-4 btn-secondary text-xs py-1.5 px-3 bg-white/10 hover:bg-white/20 text-white border-white/20"
          >
            ⬇ Unduh
          </a>
        </div>
      )}
    </>
  );
}
