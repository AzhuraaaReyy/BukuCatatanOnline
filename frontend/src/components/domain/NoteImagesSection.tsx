import { useState, useEffect, useRef } from "react";
import { noteImageService } from "../../services/apiServices";
import type { NoteImage } from "../../types";

interface NoteImagesSectionProps {
  noteId: number;
}

export function NoteImagesSection({ noteId }: NoteImagesSectionProps) {
  const [images, setImages] = useState<NoteImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState<number | null>(null);
  const [editingCaptionId, setEditingCaptionId] = useState<number | null>(null);
  const [captionInput, setCaptionInput] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    noteImageService.getImagesByNoteId(noteId).then((data) => {
      setImages(data);
      setLoading(false);
    });
  }, [noteId]);

  const handleFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    const validFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (validFiles.length === 0) {
      setError("Hanya file gambar (JPG, PNG, WebP, GIF) yang didukung.");
      setUploading(false);
      return;
    }

    try {
      const uploadedList: NoteImage[] = [];
      for (const file of validFiles) {
        const img = await noteImageService.uploadImage(noteId, file);
        uploadedList.push(img);
      }
      setImages((prev) => [...uploadedList, ...prev]);
    } catch (err: any) {
      setError(err.message || "Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!confirm("Hapus gambar ini?")) return;
    await noteImageService.deleteImage(noteId, id);
    setImages((prev) => prev.filter((img) => img.id !== id));
    if (activeImageIdx !== null && images[activeImageIdx]?.id === id) {
      setActiveImageIdx(null);
    }
  };

  const handleSaveCaption = async (id: number) => {
    if (!captionInput.trim()) {
      setEditingCaptionId(null);
      return;
    }
    const updated = await noteImageService.updateCaption(
      noteId,
      id,
      captionInput.trim(),
    );
    setImages((prev) => prev.map((img) => (img.id === id ? updated : img)));
    setEditingCaptionId(null);
  };

  const activeImage = activeImageIdx !== null ? images[activeImageIdx] : null;

  return (
    <div className="card p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-navy-900 text-base flex items-center gap-2">
            <span>🖼️</span> Gambar & Screenshot
          </h3>
          <span className="badge badge-blue text-xs px-2.5 py-0.5 font-bold">
            {images.length}
          </span>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5"
        >
          {uploading ? (
            <>
              <svg
                className="animate-spin w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Mengunggah...
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Tambah Gambar
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </div>

      {error && (
        <div className="p-3 mb-4 text-xs bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="font-bold text-slate-400 hover:text-slate-600"
          >
            ×
          </button>
        </div>
      )}

      {/* Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 sm:p-5 text-center cursor-pointer transition-all mb-4 ${
          dragActive
            ? "border-navy-600 bg-blue-50/80 scale-[0.99]"
            : "border-blue-100 bg-blue-50/30 hover:bg-blue-50/60 hover:border-blue-300"
        }`}
      >
        <div className="text-3xl mb-1">📷</div>
        <p className="text-xs sm:text-sm font-semibold text-navy-900">
          Klik atau Tarik (Drag & Drop) screenshot ke sini
        </p>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Mendukung banyak file gambar sekaligus (PNG, JPG, WebP) tanpa batasan
          jumlah.
        </p>
      </div>

      {/* Images Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-xl" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-6 text-slate-400 text-xs">
          Belum ada screenshot atau gambar yang dilampirkan.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {images.map((img, idx) => (
            <div
              key={img.id}
              onClick={() => setActiveImageIdx(idx)}
              className="group relative rounded-xl border border-blue-100 overflow-hidden bg-slate-900/5 hover:shadow-float transition-all cursor-pointer flex flex-col justify-between"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video w-full overflow-hidden bg-slate-900/10">
                <img
                  src={img.url}
                  alt={img.caption || img.original_name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-navy-900/0 group-hover:bg-navy-900/20 transition-all flex items-center justify-center">
                  <span className="text-white opacity-0 group-hover:opacity-100 text-xs font-semibold bg-navy-900/70 px-2.5 py-1 rounded-full backdrop-blur-sm transition-opacity">
                    🔍 Perbesar
                  </span>
                </div>
                {/* Delete button */}
                <button
                  onClick={(e) => handleDelete(e, img.id)}
                  title="Hapus Gambar"
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow-sm"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>

              {/* Caption Footer */}
              <div className="p-2 bg-white flex items-center justify-between gap-1 text-xs">
                {editingCaptionId === img.id ? (
                  <div
                    className="flex items-center gap-1 w-full"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="text"
                      value={captionInput}
                      onChange={(e) => setCaptionInput(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSaveCaption(img.id)
                      }
                      className="input-field text-xs py-0.5 px-1.5 h-6 min-w-0 flex-1"
                      placeholder="Judul / caption..."
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveCaption(img.id)}
                      className="text-emerald-600 hover:text-emerald-700 font-bold px-1 text-xs"
                    >
                      ✓
                    </button>
                  </div>
                ) : (
                  <>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCaptionId(img.id);
                        setCaptionInput(img.caption || "");
                      }}
                      className="truncate text-slate-700 font-medium text-[11px] hover:text-navy-700 flex-1"
                      title={img.caption || img.original_name}
                    >
                      {img.caption || img.original_name}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCaptionId(img.id);
                        setCaptionInput(img.caption || "");
                      }}
                      className="text-slate-300 hover:text-slate-500 opacity-60 group-hover:opacity-100 transition-opacity p-0.5"
                      title="Edit Caption"
                    >
                      ✏️
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeImage && activeImageIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/90 backdrop-blur-md flex flex-col justify-between p-4 animate-fade-in"
          onClick={() => setActiveImageIdx(null)}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between text-white z-10">
            <div>
              <p className="font-semibold text-sm truncate max-w-xs sm:max-w-md">
                {activeImage.caption || activeImage.original_name}
              </p>
              <p className="text-[11px] text-blue-200">
                {activeImageIdx + 1} dari {images.length} ·{" "}
                {new Date(activeImage.created_at).toLocaleDateString("id-ID")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={activeImage.url}
                download={activeImage.original_name}
                onClick={(e) => e.stopPropagation()}
                className="btn-secondary text-xs py-1.5 px-3 bg-white/10 hover:bg-white/20 text-white border-white/20"
              >
                ⬇ Unduh
              </a>
              <button
                onClick={() => setActiveImageIdx(null)}
                className="text-white hover:text-blue-200 p-1.5 rounded-full hover:bg-white/10 text-xl font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Main Image Container */}
          <div className="flex-1 flex items-center justify-center relative my-2 overflow-hidden">
            {/* Prev Button */}
            {activeImageIdx > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIdx((prev) =>
                    prev !== null ? prev - 1 : null,
                  );
                }}
                className="absolute left-2 sm:left-4 z-10 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center text-xl transition-all"
              >
                ‹
              </button>
            )}

            <img
              src={activeImage.url}
              alt={activeImage.caption || activeImage.original_name}
              className="max-h-[80vh] max-w-full object-contain rounded-lg shadow-float"
              onClick={(e) => e.stopPropagation()}
            />

            {/* Next Button */}
            {activeImageIdx < images.length - 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIdx((prev) =>
                    prev !== null ? prev + 1 : null,
                  );
                }}
                className="absolute right-2 sm:right-4 z-10 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center text-xl transition-all"
              >
                ›
              </button>
            )}
          </div>

          {/* Footer Caption */}
          <div className="text-center text-white/80 text-xs py-2 bg-black/30 rounded-xl backdrop-blur-sm max-w-xl mx-auto w-full">
            {activeImage.caption ? (
              <p className="font-medium text-sm text-white">
                {activeImage.caption}
              </p>
            ) : (
              <p className="text-slate-400 italic">Tidak ada caption</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
