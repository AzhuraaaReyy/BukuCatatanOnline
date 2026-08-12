import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/apiServices'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok.')
      return
    }
    if (form.password.length < 8) {
      setError('Password minimal 8 karakter.')
      return
    }
    setLoading(true)
    try {
      await authService.register({ name: form.name, email: form.email, password: form.password })
      navigate('/dashboard')
    } catch {
      setError('Pendaftaran gagal. Email mungkin sudah terdaftar.')
    } finally {
      setLoading(false)
    }
  }

  const strength = form.password.length === 0 ? 0
    : form.password.length < 6 ? 1
    : form.password.length < 10 ? 2 : 3

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy-900 mb-1">Buat Akun Baru ✨</h1>
        <p className="text-slate-500 text-sm">Mulai perjalanan belajarmu hari ini!</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-5 flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nama */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nama Lengkap</label>
          <input
            id="register-name"
            type="text"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="input-field"
            placeholder="Nama lengkapmu"
            required
            autoComplete="name"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
          <input
            id="register-email"
            type="email"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            className="input-field"
            placeholder="email@contoh.com"
            required
            autoComplete="email"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
          <input
            id="register-password"
            type="password"
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            className="input-field"
            placeholder="Minimal 8 karakter"
            required
            autoComplete="new-password"
          />
          {/* Strength bar */}
          {form.password && (
            <div className="mt-2 flex gap-1">
              {[1, 2, 3].map(i => (
                <div key={i}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                    strength >= i
                      ? i === 1 ? 'bg-red-400' : i === 2 ? 'bg-yellow-400' : 'bg-emerald-500'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
              <span className={`text-xs ml-1 font-medium ${
                strength === 1 ? 'text-red-500' : strength === 2 ? 'text-yellow-600' : 'text-emerald-600'
              }`}>
                {strength === 1 ? 'Lemah' : strength === 2 ? 'Sedang' : 'Kuat'}
              </span>
            </div>
          )}
        </div>

        {/* Confirm */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Konfirmasi Password</label>
          <input
            id="register-confirm-password"
            type="password"
            value={form.confirmPassword}
            onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
            className={`input-field ${
              form.confirmPassword && form.confirmPassword !== form.password
                ? 'border-red-300 focus:ring-red-400'
                : ''
            }`}
            placeholder="Ulangi password"
            required
            autoComplete="new-password"
          />
          {form.confirmPassword && form.confirmPassword !== form.password && (
            <p className="text-red-500 text-xs mt-1">Password tidak cocok</p>
          )}
        </div>

        <button
          id="register-submit"
          type="submit"
          disabled={loading}
          className="w-full bg-navy-800 hover:bg-navy-900 text-white font-semibold py-3.5
                     rounded-xl shadow-btn transition-all duration-200 active:scale-95
                     disabled:opacity-60 disabled:cursor-not-allowed mt-2"
        >
          {loading ? 'Mendaftarkan...' : 'Daftar Sekarang →'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Sudah punya akun?{' '}
        <Link to="/login" className="text-navy-700 font-semibold hover:underline">
          Masuk di sini
        </Link>
      </p>
    </div>
  )
}
