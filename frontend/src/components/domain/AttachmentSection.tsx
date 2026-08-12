import { useState, useEffect, useRef } from "react";
import {
  attachmentDB,
  getFileIcon,
  formatFileSize,
  type AttachmentRecord,
} from "../../services/attachmentDB";

interface AttachmentSectionProps {
  noteId: number;
}

const ACCEPTED = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.csv";

export function AttachmentSection({ noteId }: AttachmentSectionProps) {
  const [attachments, setAttachments] = useState<AttachmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    attachmentDB.getByNoteId(noteId).then((list) => {
      setAttachments(list);
      setLoading(false);
    });
  }, [noteId]);

  const handleFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const saved: AttachmentRecord[] = [];
      for (const file of Array.from(files)) {
        const record = await attachmentDB.save(noteId, file);
        saved.push(record);
      }
      setAttachments((prev) => [...saved, ...prev]);
    } catch (err: any) {
      setError(err.message || "Gagal mengunggah file.");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files.length > 0) handleFiles(e.dataTransfer.files);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus lampiran ini?")) return;
    await attachmentDB.delete(id);
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleDownload = async (attachment: AttachmentRecord) => {
    const url = await attachmentDB.getBlobUrl(attachment.id);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = attachment.original_name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="card p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-navy-900 text-base flex items-center gap-2">
            <span>📎</span> Lampiran File
          </h3>
          <span className="badge badge-blue text-xs px-2.5 py-0.5 font-bold">
            {attachments.length}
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
              Tambah File
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED}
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

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all mb-4 ${
          dragActive
            ? "border-navy-600 bg-blue-50/80 scale-[0.99]"
            : "border-blue-100 bg-blue-50/30 hover:bg-blue-50/60 hover:border-blue-300"
        }`}
      >
        <div className="text-3xl mb-1">📂</div>
        <p className="text-xs sm:text-sm font-semibold text-navy-900">
          Klik atau Tarik file ke sini
        </p>
        <p className="text-[11px] text-slate-400 mt-0.5">
          PDF, Word, Excel, PowerPoint, TXT, ZIP
        </p>
      </div>

      {/* File List */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="skeleton h-14 rounded-xl" />
          ))}
        </div>
      ) : attachments.length === 0 ? (
        <p className="text-center py-4 text-slate-400 text-xs">
          Belum ada file yang dilampirkan.
        </p>
      ) : (
        <div className="space-y-2">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-blue-50/40 border border-blue-100 hover:bg-blue-50 transition-colors group"
            >
              <span className="text-2xl flex-shrink-0">
                {getFileIcon(att.mime_type, att.original_name)}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-navy-900 text-sm truncate">
                  {att.original_name}
                </p>
                <p className="text-[11px] text-slate-400">
                  {formatFileSize(att.size)} ·{" "}
                  {new Date(att.created_at).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  onClick={() => handleDownload(att)}
                  className="w-8 h-8 rounded-lg bg-navy-700 hover:bg-navy-800 text-white flex items-center justify-center text-sm transition-colors"
                  title="Unduh"
                >
                  ⬇
                </button>
                <button
                  onClick={() => handleDelete(att.id)}
                  className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center text-sm transition-colors opacity-60 group-hover:opacity-100"
                  title="Hapus"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
