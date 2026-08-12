import { useState, useEffect } from 'react'
import { tagService } from '../services/apiServices'
import type { Tag } from '../types'

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [newTag, setNewTag] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    tagService.getAll().then(t => { setTags(t); setLoading(false) })
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTag.trim()) return
    setError('')
    setSaving(true)
    try {
      const tag = await tagService.create(newTag.trim())
      setTags(prev => [...prev, tag])
      setNewTag('')
    } catch {
      setError('Tag sudah ada atau terjadi kesalahan.')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id: number) => {
    await tagService.delete(id)
    setTags(prev => prev.filter(t => t.id !== id))
  }

  const TAG_COLORS = [
    'bg-blue-100 text-blue-700 border-blue-200',
    'bg-purple-100 text-purple-700 border-purple-200',
    'bg-emerald-100 text-emerald-700 border-emerald-200',
    'bg-amber-100 text-amber-700 border-amber-200',
    'bg-rose-100 text-rose-700 border-rose-200',
    'bg-cyan-100 text-cyan-700 border-cyan-200',
    'bg-indigo-100 text-indigo-700 border-indigo-200',
    'bg-orange-100 text-orange-700 border-orange-200',
  ]

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="page-header">
        <div>
          <h2 className="page-title">Tag</h2>
          <p className="text-slate-400 text-sm mt-0.5">{tags.length} tag tersimpan</p>
        </div>
      </div>

      {/* Add Tag Form */}
      <div className="card mb-6 p-4 sm:p-5">
        <h3 className="font-bold text-navy-900 text-sm mb-3">Buat Tag Baru</h3>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">#</span>
            <input
              id="new-tag-input"
              type="text"
              value={newTag}
              onChange={e => setNewTag(e.target.value.toLowerCase().replace(/\s/g, '-'))}
              className="input-field pl-8"
              placeholder="nama-tag"
              maxLength={30}
            />
          </div>
          <button type="submit" disabled={saving || !newTag.trim()} className="btn-primary justify-center sm:flex-shrink-0">
            {saving ? '...' : '+ Tambah'}
          </button>
        </form>
        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        <p className="text-xs text-slate-400 mt-2">Tag otomatis lowercase. Gunakan - untuk spasi.</p>
      </div>

      {/* Tags Cloud */}
      {loading ? (
        <div className="flex flex-wrap gap-2.5 sm:gap-3">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-10 w-24 rounded-full" />)}
        </div>
      ) : tags.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🏷️</div>
          <h3 className="text-lg font-bold text-navy-900 mb-2">Belum ada tag</h3>
          <p className="text-slate-400 text-sm">Buat tag pertama untuk mengorganisir catatanmu!</p>
        </div>
      ) : (
        <div className="card p-4 sm:p-5">
          <h3 className="font-bold text-navy-900 text-sm mb-4">Semua Tag</h3>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {tags.map((tag, idx) => (
              <div key={tag.id}
                className={`flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-semibold
                            border ${TAG_COLORS[idx % TAG_COLORS.length]} group transition-all`}>
                <span>#{tag.name}</span>
                {tag.notes_count !== undefined && (
                  <span className="opacity-60 font-normal text-xs">({tag.notes_count})</span>
                )}
                <button
                  onClick={() => handleDelete(tag.id)}
                  className="opacity-75 sm:opacity-0 sm:group-hover:opacity-100 ml-1 transition-opacity hover:opacity-100
                             w-4 h-4 rounded-full bg-current/20 flex items-center justify-center text-[10px]"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
