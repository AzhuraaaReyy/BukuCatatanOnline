import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { subjectService } from "../services/apiServices";
import type { Subject } from "../types";

/* ── Color System for Subject Cards ── */
const CARD_COLORS = [
  { gradient: "from-blue-500 to-blue-700", icon: "💻", badge: "bg-blue-600" },
  {
    gradient: "from-purple-500 to-purple-700",
    icon: "🗄️",
    badge: "bg-purple-600",
  },
  {
    gradient: "from-emerald-500 to-emerald-700",
    icon: "📐",
    badge: "bg-emerald-600",
  },
  {
    gradient: "from-amber-400 to-orange-500",
    icon: "🌿",
    badge: "bg-orange-500",
  },
  { gradient: "from-rose-500 to-rose-700", icon: "📚", badge: "bg-rose-600" },
  { gradient: "from-cyan-500 to-teal-600", icon: "🌍", badge: "bg-teal-600" },
];
function cardColor(idx: number) {
  return CARD_COLORS[idx % CARD_COLORS.length];
}

/* ── Subject Card ── */
function SubjectCardNew({
  subject,
  index,
  onEdit,
  onDelete,
}: {
  subject: Subject;
  index: number;
  onEdit: (s: Subject) => void;
  onDelete: (id: number) => void;
}) {
  const { gradient, icon, badge } = cardColor(index);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={`subject-card bg-gradient-to-br ${gradient} card-hover`}>
      <div className="subject-card-inner">
        {/* Decorative circles */}
        <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-white/10" />
        <div className="absolute bottom-2 -right-2 w-12 h-12 rounded-full bg-white/10" />

        {/* Top Row */}
        <div className="flex items-start justify-between relative z-10">
          <div className="text-3xl">{icon}</div>
          <div className="flex items-center gap-1">
            {subject.is_favorite && (
              <span className="text-amber-300 text-lg">⭐</span>
            )}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen((v) => !v);
                }}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/20 transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                </svg>
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 top-8 bg-white rounded-xl shadow-float border border-blue-50
                                z-50 w-36 py-1 text-sm"
                >
                  <button
                    onClick={() => {
                      onEdit(subject);
                      setMenuOpen(false);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-slate-700 hover:bg-blue-50"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => {
                      onDelete(subject.id);
                      setMenuOpen(false);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-red-600 hover:bg-red-50"
                  >
                    🗑️ Hapus
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="relative z-10">
          <h3 className="font-bold text-white text-base leading-tight mb-1">
            {subject.name}
          </h3>
          {subject.description && (
            <p className="text-white/70 text-xs line-clamp-1 mb-2">
              {subject.description}
            </p>
          )}
          <div
            className={`inline-flex items-center gap-1 ${badge} rounded-full px-2 py-0.5`}
          >
            <span className="text-white text-xs font-medium">
              {subject.notes_count ?? 0} catatan
            </span>
            {(subject.flashcards_count ?? 0) > 0 && (
              <>
                <span className="text-white/60">·</span>
                <span className="text-white text-xs font-medium">
                  {subject.flashcards_count} flashcard
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Link overlay */}
      <Link
        to={`/notes?subject=${subject.id}`}
        className="absolute inset-0 z-0"
      />
    </div>
  );
}

/* ── Add Subject Modal ── */
function SubjectFormModal({
  onClose,
  onSave,
  initial,
}: {
  onClose: () => void;
  onSave: (data: { name: string; description: string }) => Promise<void>;
  initial?: Subject;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-box">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-navy-900">
            {initial ? "Edit Mata Pelajaran" : "Tambah Mata Pelajaran"}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Nama Mata Pelajaran
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="input-field"
              placeholder="Contoh: Pemrograman Web"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Deskripsi (opsional)
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="input-field resize-none"
              rows={3}
              placeholder="Deskripsi singkat mata pelajaran"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost flex-1 justify-center"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 justify-center"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Subjects Page ── */
export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        const data = await subjectService.getAll();
        setSubjects(data);
      } finally {
        setLoading(false);
      }
    };

    loadSubjects();
  }, []);

  const filtered = subjects.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAdd = async (data: { name: string; description: string }) => {
    const newSubject = await subjectService.create(data);
    setSubjects((prev) => [...prev, newSubject]);
  };

  const handleEdit = async (
    id: number,
    data: { name: string; description: string },
  ) => {
    const updated = await subjectService.update(id, data);
    setSubjects((prev) => prev.map((s) => (s.id === id ? updated : s)));
  };

  const handleDelete = async (id: number) => {
    if (
      !confirm(
        "Hapus mata pelajaran ini? Semua catatan di dalamnya juga akan terhapus.",
      )
    )
      return;

    await subjectService.delete(id);
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="page-title">Mata Pelajaran</h2>
          <p className="text-slate-400 text-sm mt-0.5">
            {subjects.length} mata pelajaran tersimpan
          </p>
        </div>
        <button
          id="add-subject-btn"
          onClick={() => setShowAdd(true)}
          className="btn-primary self-start sm:self-auto"
        >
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
          Tambah
        </button>
      </div>

      {/* Search */}
      <div className="mb-6 relative w-full sm:max-w-sm">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-11"
          placeholder="Cari mata pelajaran..."
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="skeleton h-40 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-lg font-bold text-navy-900 mb-2">
            {search ? "Tidak ditemukan" : "Belum ada mata pelajaran"}
          </h3>
          <p className="text-slate-400 text-sm mb-5">
            {search
              ? "Coba kata kunci yang berbeda"
              : "Tambah mata pelajaran pertama untuk mulai belajar!"}
          </p>
          {!search && (
            <button onClick={() => setShowAdd(true)} className="btn-primary">
              + Tambah Mata Pelajaran
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((subject, idx) => (
            <SubjectCardNew
              key={subject.id}
              subject={subject}
              index={idx}
              onEdit={() => setEditing(subject)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showAdd && (
        <SubjectFormModal
          onClose={() => setShowAdd(false)}
          onSave={handleAdd}
        />
      )}

      {editing && (
        <SubjectFormModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(data) => handleEdit(editing.id, data)}
        />
      )}
    </div>
  );
}
