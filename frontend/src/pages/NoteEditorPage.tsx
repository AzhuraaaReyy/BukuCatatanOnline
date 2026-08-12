import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { noteService, subjectService, tagService } from '../services/apiServices'
import { imageDB } from '../services/imageDB'
import { NoteImagesSection } from '../components/domain/NoteImagesSection'
import { FormattedContent } from '../components/domain/FormattedContent'
import type { Subject, Tag } from '../types'

const UNDERSTANDING_OPTIONS = [
  { value: 'NOT_UNDERSTOOD', label: '😕 Belum Paham', cls: 'border-red-300 bg-red-50 text-red-700' },
  { value: 'NEED_REVIEW',    label: '🤔 Perlu Review', cls: 'border-amber-300 bg-amber-50 text-amber-700' },
  { value: 'UNDERSTOOD',     label: '✅ Sudah Paham',  cls: 'border-emerald-300 bg-emerald-50 text-emerald-700' },
]

export default function NoteEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [form, setForm] = useState({
    title: '',
    subject_id: '',
    content: '',
    summary: '',
    key_points: '',
    understanding_status: 'NOT_UNDERSTOOD',
    is_favorite: false,
    tag_ids: [] as number[],
  })

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<string>('')
  const [activeSection, setActiveSection] = useState<'content' | 'summary' | 'keypoints'>('content')
  const [insertingImage, setInsertingImage] = useState(false)

  const inlineFileInputRef = useRef<HTMLInputElement>(null)

  const handleInsertInlineImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setInsertingImage(true)
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue
        // Save to IndexedDB — no localStorage quota issues!
        const imgId = await imageDB.save(file)
        const caption = file.name.replace(/\.[^/.]+$/, '') // strip extension
        // Insert a small reference placeholder (not base64!) into content
        const placeholder = `\n\n![${caption}](idb://${imgId})\n\n`
        setForm(f => ({ ...f, content: f.content + placeholder }))
      }
    } catch (err) {
      console.error('Failed to save image:', err)
    } finally {
      setInsertingImage(false)
      if (inlineFileInputRef.current) inlineFileInputRef.current.value = ''
    }
  }

  useEffect(() => {
    const load = async () => {
      const [s, t] = await Promise.all([subjectService.getAll(), tagService.getAll()])
      setSubjects(s); setTags(t)
      if (isEdit) {
        const note = await noteService.getById(Number(id))
        setForm({
          title: note.title,
          subject_id: String(note.subject_id ?? ''),
          content: note.content ?? '',
          summary: note.summary ?? '',
          key_points: note.key_points ?? '',
          understanding_status: note.understanding_status ?? 'NOT_UNDERSTOOD',
          is_favorite: note.is_favorite ?? false,
          tag_ids: note.tags?.map(t => t.id) ?? [],
        })
        setLoading(false)
      }
    }
    load()
  }, [id, isEdit])

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        subject_id: form.subject_id ? Number(form.subject_id) : undefined,
        content: form.content,
        summary: form.summary,
        key_points: form.key_points,
        understanding_status: form.understanding_status as any,
        is_favorite: form.is_favorite,
        tag_ids: form.tag_ids,
      }
      if (isEdit) {
        await noteService.update(Number(id), payload)
      } else {
        const note = await noteService.create(payload)
        navigate(`/notes/${note.id}`, { replace: true })
        setSaving(false)
        return
      }
      setSavedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }))
    } finally { setSaving(false) }
  }

  const toggleTag = (tagId: number) => {
    setForm(f => ({
      ...f,
      tag_ids: f.tag_ids.includes(tagId)
        ? f.tag_ids.filter(t => t !== tagId)
        : [...f.tag_ids, tagId]
    }))
  }

  if (loading) return (
    <div className="animate-pulse space-y-4">
      <div className="skeleton h-14 rounded-2xl" />
      <div className="skeleton h-64 rounded-2xl" />
    </div>
  )

  const selectedSubject = subjects.find(s => s.id === Number(form.subject_id))

  return (
    <div className="animate-fade-in max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400 mb-4 font-medium">
        <Link to="/notes" className="hover:text-navy-600">Catatan</Link>
        <span>›</span>
        {selectedSubject && (
          <>
            <span className="text-slate-400">{selectedSubject.name}</span>
            <span>›</span>
          </>
        )}
        <span className="text-navy-700">{form.title || (isEdit ? 'Edit Catatan' : 'Catatan Baru')}</span>
      </div>

      {/* Top Toolbar */}
      <div className="card mb-5 p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Favorite */}
            <button
              type="button"
              onClick={() => setForm(f => ({ ...f, is_favorite: !f.is_favorite }))}
              title="Favorit"
              className={`p-2 rounded-xl transition-all duration-200 ${
                form.is_favorite
                  ? 'bg-amber-100 text-amber-500'
                  : 'text-slate-300 hover:text-amber-400 hover:bg-amber-50'
              }`}
            >
              <svg className="w-5 h-5" fill={form.is_favorite ? 'currentColor' : 'none'}
                viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </button>

            {/* Understanding Status */}
            <select
              value={form.understanding_status}
              onChange={e => setForm(f => ({ ...f, understanding_status: e.target.value }))}
              className={`text-xs font-semibold px-2 py-1.5 rounded-xl border-2 cursor-pointer
                          focus:outline-none transition-all ${
                UNDERSTANDING_OPTIONS.find(o => o.value === form.understanding_status)?.cls ?? ''
              }`}
            >
              {UNDERSTANDING_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            {/* Subject */}
            <select
              value={form.subject_id}
              onChange={e => setForm(f => ({ ...f, subject_id: e.target.value }))}
              className="text-xs font-semibold px-2 py-1.5 rounded-xl border border-blue-100 bg-blue-50
                         text-navy-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-navy-400"
            >
              <option value="">📚 Mata Pelajaran</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {savedAt && (
              <span className="text-xs text-slate-400 hidden sm:block">✓ {savedAt}</span>
            )}
            <button type="button" onClick={() => navigate(-1)} className="btn-ghost text-xs py-1.5 px-3">
              Batal
            </button>
            <button
              type="button"
              id="save-note-btn"
              onClick={handleSave}
              disabled={saving || !form.title || !form.content}
              className="btn-primary text-xs py-1.5 px-3 disabled:opacity-60"
            >
              {saving ? (
                <span className="flex items-center gap-1.5">
                  <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Simpan...
                </span>
              ) : (
                <>💾 Simpan</>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* ── Right Panel (shown first on mobile) ── */}
        <div className="space-y-4 order-first lg:order-last">
          {/* Tags */}
          <div className="card p-4">
            <h4 className="font-bold text-navy-900 text-sm mb-3">🏷️ Tag</h4>
            {tags.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada tag.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map(t => (
                  <button key={t.id}
                    type="button"
                    onClick={() => toggleTag(t.id)}
                    className={`text-xs font-semibold px-3 py-1 rounded-full transition-all duration-150 ${
                      form.tag_ids.includes(t.id)
                        ? 'bg-navy-700 text-white'
                        : 'bg-blue-50 text-navy-600 hover:bg-blue-100'
                    }`}>
                    #{t.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Note Structure Guide - hidden on mobile to save space */}
          <div className="card p-4 hidden sm:block">
            <h4 className="font-bold text-navy-900 text-sm mb-3">📋 Struktur Catatan</h4>
            <div className="space-y-2">
              {[
                { label: 'Pertanyaan', done: form.content.length > 0 },
                { label: 'Penjelasan', done: form.content.length > 50 },
                { label: 'Ringkasan', done: form.summary.length > 0 },
                { label: 'Alasan Penting', done: form.content.length > 100 },
                { label: 'Konsep Utama', done: form.key_points.length > 0 },
                { label: 'Kesimpulan', done: form.summary.length > 50 },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                    item.done ? 'bg-emerald-500' : 'border-2 border-slate-200'
                  }`}>
                    {item.done && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24"
                        stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-xs font-medium ${item.done ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="bg-blue-50 rounded-2xl p-3 sm:p-4 border border-blue-100">
            <p className="text-xs font-bold text-navy-700 mb-1">💡 Tips</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Catatan yang baik mengandung pertanyaan, penjelasan, contoh, dan kesimpulan.
            </p>
          </div>
        </div>

        {/* ── Editor Area ── */}
        <div className="lg:col-span-3 space-y-4">
          {/* Title */}
          <div className="card p-4 sm:p-5">
            <input
              id="note-title"
              type="text"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full text-xl sm:text-2xl font-bold text-navy-900 bg-transparent focus:outline-none
                         placeholder:text-slate-300 border-b border-blue-50 pb-3 mb-3"
              placeholder="Judul catatan..."
            />

            {/* Section Tabs + Insert Image Button */}
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none mb-4">
              <div className="flex gap-2">
                {[
                  { id: 'content' as const, label: '📝 Isi Catatan' },
                  { id: 'summary' as const, label: '💡 Ringkasan' },
                  { id: 'keypoints' as const, label: '🔑 Poin Kunci' },
                ].map(s => (
                  <button key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    className={`flex-shrink-0 text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg transition-all ${
                      activeSection === s.id
                        ? 'bg-navy-700 text-white'
                        : 'text-slate-400 hover:bg-blue-50 hover:text-navy-700'
                    }`}>
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Notion-style Insert Image button */}
              <button
                type="button"
                onClick={() => inlineFileInputRef.current?.click()}
                disabled={insertingImage}
                className="flex-shrink-0 btn-secondary text-xs py-1.5 px-3 bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100 flex items-center gap-1.5 font-semibold"
              >
                {insertingImage ? (
                  <>
                    <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Mengompres...
                  </>
                ) : (
                  <>📷 Sisipkan Gambar</>
                )}
              </button>
              <input
                ref={inlineFileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleInsertInlineImage}
              />
            </div>

            {activeSection === 'content' && (
              <div className="space-y-0">
                {/* Editor textarea */}
                <textarea
                  id="note-content"
                  value={form.content}
                  onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                  className="w-full min-h-[200px] sm:min-h-[280px] text-sm text-slate-700 bg-transparent focus:outline-none
                             resize-none leading-relaxed placeholder:text-slate-300 font-mono"
                  placeholder={`Tulis isi catatanmu di sini...\n\nGunakan tombol 📷 Sisipkan Gambar untuk menambahkan screenshot — gambar akan tampil langsung di bawah ini.`}
                />

                {/* Live Preview: hanya tampil jika ada gambar disisipkan */}
                {/idb:\/\/|data:image/.test(form.content) && (
                  <div className="border-t border-blue-50 pt-4 mt-2">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-100">
                        👁️ Pratinjau Gambar
                      </span>
                      <span className="text-xs text-slate-400">Gambar yang disisipkan akan tampil di sini</span>
                    </div>
                    <div className="bg-slate-50/60 rounded-xl p-3 border border-blue-50">
                      <FormattedContent text={form.content} />
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeSection === 'summary' && (
              <div>
                <p className="text-xs text-slate-400 mb-2">💡 Tulis ringkasan singkat materi</p>
                <textarea
                  value={form.summary}
                  onChange={e => setForm(f => ({ ...f, summary: e.target.value }))}
                  className="w-full min-h-[200px] sm:min-h-[280px] text-sm text-slate-700 bg-transparent focus:outline-none
                             resize-none leading-relaxed placeholder:text-slate-300"
                  placeholder="Tulis ringkasan materi di sini..."
                />
              </div>
            )}
            {activeSection === 'keypoints' && (
              <div>
                <p className="text-xs text-slate-400 mb-2">🔑 Poin-poin penting (satu per baris atau format list)</p>
                <textarea
                  value={form.key_points}
                  onChange={e => setForm(f => ({ ...f, key_points: e.target.value }))}
                  className="w-full min-h-[200px] sm:min-h-[280px] text-sm text-slate-700 bg-transparent focus:outline-none
                             resize-none leading-relaxed placeholder:text-slate-300 font-mono"
                  placeholder="- Poin penting pertama&#10;- Poin penting kedua&#10;- Poin penting ketiga"
                />
              </div>
            )}
          </div>

          {/* Gambar & Screenshot Section */}
          {isEdit ? (
            <NoteImagesSection noteId={Number(id)} />
          ) : (
            <div className="card p-4 sm:p-5 text-center bg-blue-50/50 border-dashed border-2 border-blue-100">
              <div className="text-3xl mb-2">📸</div>
              <p className="font-semibold text-navy-900 text-sm mb-1">Upload Gambar & Screenshot</p>
              <p className="text-slate-400 text-xs">
                Simpan catatan ini terlebih dahulu untuk mengunggah dan melampirkan screenshot materi.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
