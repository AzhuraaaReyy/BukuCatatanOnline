import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { dashboardService, authService } from "../services/apiServices";
import type { DashboardStats, Note, User } from "../types";

/* ── helpers ── */
function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3_600_000);
  const d = Math.floor(diff / 86_400_000);
  if (d > 1) return `${d} hari yang lalu`;
  if (d === 1) return "Kemarin";
  if (h >= 1) return `${h} jam yang lalu`;
  return "Baru saja";
}

/* ── Subject Color Helper ── */
const SUBJECT_COLORS: Record<number, string> = {
  0: "bg-blue-500",
  1: "bg-purple-500",
  2: "bg-emerald-500",
  3: "bg-amber-500",
  4: "bg-rose-500",
  5: "bg-cyan-500",
};
function subjectColor(id?: number) {
  return SUBJECT_COLORS[(id ?? 0) % 6];
}

const SUBJECT_ICONS: Record<number, string> = {
  0: "💻",
  1: "🗄️",
  2: "📐",
  3: "🌿",
  4: "📚",
  5: "🌍",
};
function subjectIcon(id?: number) {
  return SUBJECT_ICONS[(id ?? 0) % 6];
}

/* ── Stat Card ── */
interface StatProps {
  icon: string;
  label: string;
  value: string | number;
  iconBg: string;
  iconText: string;
  suffix?: string;
}
function StatCard({ icon, label, value, iconBg, iconText, suffix }: StatProps) {
  return (
    <div className="stat-card animate-slide-up p-2.5 sm:p-4 gap-2.5 sm:gap-4 flex items-center">
      <div
        className={`stat-icon w-9 h-9 sm:w-11 sm:h-11 text-base sm:text-xl rounded-xl flex-shrink-0 flex items-center justify-center ${iconBg}`}
      >
        <span className={`leading-none ${iconText}`}>{icon}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-lg sm:text-2xl font-bold text-navy-900 leading-none">
          {value}
          {suffix && (
            <span className="text-xs sm:text-sm font-semibold text-slate-400 ml-0.5">
              {suffix}
            </span>
          )}
        </p>
        <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1 leading-snug">
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── Recent Note Item ── */
function RecentNoteItem({ note }: { note: Note }) {
  const color = subjectColor(note.subject_id);
  const icon = subjectIcon(note.subject_id);

  const statusBadge: Record<string, { cls: string; label: string }> = {
    UNDERSTOOD: { cls: "bg-emerald-100 text-emerald-700", label: "Paham" },
    NOT_UNDERSTOOD: { cls: "bg-red-100 text-red-700", label: "Perlu Ulang" },
    NEED_REVIEW: { cls: "bg-amber-100 text-amber-700", label: "Perlu Review" },
  };
  const s = statusBadge[note.understanding_status ?? "NOT_UNDERSTOOD"];

  return (
    <Link
      to={`/notes/${note.id}`}
      className="flex items-center gap-4 p-4 rounded-2xl hover:bg-blue-50 transition-all duration-200 group"
    >
      <div
        className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center text-xl flex-shrink-0`}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-navy-900 text-sm truncate group-hover:text-navy-700">
          {note.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {note.subject && (
            <span className="text-xs text-slate-400 truncate">
              {note.subject.name}
            </span>
          )}
          {note.subject && s && <span className="text-slate-300">·</span>}
          {s && (
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.cls}`}
            >
              {s.label}
            </span>
          )}
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-xs text-slate-400">{timeAgo(note.updated_at)}</p>
        {note.is_favorite && <span className="text-amber-400 text-sm">⭐</span>}
      </div>
    </Link>
  );
}

/* ── Main Dashboard ── */
export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentNotes, setRecentNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [u, s, notes] = await Promise.all([
          authService.getMe(),
          dashboardService.getStats(),
          dashboardService.getRecentNotes(),
        ]);
        setUser(u);
        setStats(s);
        setRecentNotes(notes);
      } catch (error: any) {
        if (error?.response?.status === 401) {
          authService.logout();
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Selamat Pagi";
    if (h < 15) return "Selamat Siang";
    if (h < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  const firstName = user?.name?.split(" ")[0] ?? "Pelajar";
  const getProgressPercentage = (s: DashboardStats | null): number => {
    if (!s || s.total_notes === 0) return 0;
    const understoodCount = Math.max(0, s.total_notes - s.notes_not_understood);
    const noteRate = (understoodCount / s.total_notes) * 100;
    if (s.total_flashcards > 0) {
      const dueCount = s.flashcards_due ?? 0;
      const masteredFC = Math.max(0, s.total_flashcards - dueCount);
      const fcRate = (masteredFC / s.total_flashcards) * 100;
      return Math.round((noteRate + fcRate) / 2);
    }
    return Math.round(noteRate);
  };

  const progress = getProgressPercentage(stats);

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="skeleton h-28 rounded-2xl" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="skeleton h-64 rounded-2xl lg:col-span-2" />
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* ── Greeting Banner ── */}
      <div
        className="rounded-2xl p-5 sm:p-6 relative overflow-hidden shadow-sm"
        style={{
          background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
        }}
      >
        <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/5 rounded-full" />
        <div className="absolute -bottom-6 right-16 w-24 h-24 bg-white/5 rounded-full" />
        <div className="relative z-10">
          <p className="text-blue-200 text-sm font-medium mb-1">
            {greeting()},
          </p>
          <h2 className="text-2xl font-bold text-white">{firstName}! 👋</h2>
          <p className="text-blue-100 text-sm mt-1.5">
            Semangat belajar hari ini, raih cita-citamu! 💪
          </p>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          icon="📝"
          label="Total Catatan"
          value={stats?.total_notes ?? 0}
          iconBg="bg-blue-100"
          iconText="text-blue-600"
        />
        <StatCard
          icon="📚"
          label="Mata Pelajaran"
          value={stats?.total_subjects ?? 0}
          iconBg="bg-purple-100"
          iconText="text-purple-600"
        />
        <StatCard
          icon="🃏"
          label="Flashcard"
          value={stats?.total_flashcards ?? 0}
          iconBg="bg-emerald-100"
          iconText="text-emerald-600"
        />
        <StatCard
          icon="📊"
          label="Progress Belajar"
          value={progress}
          suffix="%"
          iconBg="bg-amber-100"
          iconText="text-amber-600"
        />
        <StatCard
          icon="🔥"
          label="Streak Belajar"
          value={stats?.streak_days ?? 0}
          suffix="Hari"
          iconBg="bg-rose-100"
          iconText="text-rose-600"
        />
      </div>

      {/* ── Main Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ── Catatan Terbaru ── */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-navy-900 text-base">
              Catatan Terbaru
            </h3>
            <Link
              to="/notes"
              className="text-xs font-semibold text-navy-600 hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>
          {recentNotes.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-3">📝</div>
              <p className="text-slate-500 text-sm font-medium">
                Belum ada catatan.
              </p>
              <Link
                to="/notes/new"
                className="mt-3 btn-primary inline-flex text-xs py-2 px-4"
              >
                + Buat Catatan Pertama
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-blue-50 -mx-1">
              {recentNotes.slice(0, 5).map((n) => (
                <RecentNoteItem key={n.id} note={n} />
              ))}
            </div>
          )}
        </div>

        {/* ── Sidebar Right ── */}
        <div className="space-y-4">
          {/* Sedang Dipelajari */}
          <div className="card">
            <h3 className="font-bold text-navy-900 text-base mb-4">
              Sedang Dipelajari
            </h3>
            {recentNotes[0] ? (
              <div>
                <div
                  className={`w-full h-24 rounded-xl ${subjectColor(recentNotes[0].subject_id)}
                                  flex items-center justify-center text-5xl mb-3`}
                >
                  {subjectIcon(recentNotes[0].subject_id)}
                </div>
                <p className="font-semibold text-navy-900 text-sm line-clamp-2 mb-1">
                  {recentNotes[0].title}
                </p>
                <p className="text-xs text-slate-400 mb-3">
                  {recentNotes[0].subject?.name ?? "Umum"}
                </p>
                {/* Progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Progress</span>
                    <span className="font-semibold text-navy-700">
                      {progress}%
                    </span>
                  </div>
                  <div className="progress-bar-track h-2">
                    <div
                      className="progress-bar-fill h-2"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                <Link
                  to={`/notes/${recentNotes[0].id}`}
                  className="btn-primary w-full justify-center text-xs py-2.5"
                >
                  ▶ Lanjutkan Belajar
                </Link>
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400 text-sm">
                Belum ada catatan aktif
              </div>
            )}
          </div>

          {/* Review Queue */}
          {(stats?.flashcards_due ?? 0) > 0 && (
            <div className="card border-2 border-amber-200 bg-amber-50">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">⏰</span>
                <div>
                  <p className="font-bold text-amber-800 text-sm">
                    Review Queue
                  </p>
                  <p className="text-amber-600 text-xs">
                    {stats?.flashcards_due} flashcard menunggu
                  </p>
                </div>
              </div>
              <Link
                to="/review"
                className="w-full bg-amber-500 hover:bg-amber-600 text-white
                text-xs font-semibold py-2.5 rounded-xl transition-colors text-center block"
              >
                Mulai Review →
              </Link>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card">
            <h3 className="font-bold text-navy-900 text-sm mb-3">Aksi Cepat</h3>
            <div className="space-y-2">
              {[
                { to: "/notes/new", icon: "📝", label: "Buat Catatan Baru" },
                { to: "/subjects", icon: "📚", label: "Kelola Mata Pelajaran" },
                { to: "/review", icon: "🃏", label: "Review Flashcard" },
              ].map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-50
                             transition-colors text-sm font-medium text-slate-700 group"
                >
                  <span className="text-lg">{a.icon}</span>
                  <span className="group-hover:text-navy-700">{a.label}</span>
                  <svg
                    className="w-4 h-4 ml-auto text-slate-300 group-hover:text-navy-500 transition-colors"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
