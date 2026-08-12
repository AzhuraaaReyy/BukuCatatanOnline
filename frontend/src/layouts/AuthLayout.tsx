import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex font-poppins">
      {/* ── Left Panel ── */}
      <div className="hidden lg:flex lg:w-[52%] auth-left-panel flex-col justify-between p-12 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white/5 translate-y-1/2 -translate-x-1/2" />
        <div className="absolute top-1/3 left-1/2 w-32 h-32 rounded-full bg-white/5" />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-tight">Buku Catatan Online</p>
            <p className="text-blue-200 text-sm leading-tight">Smart Study Partner</p>
          </div>
        </div>

        {/* Hero Text */}
        <div className="relative z-10 my-8">
          <h2 className="text-white font-extrabold text-4xl leading-tight mb-4">
            Buku Catatan Online<br />untuk Pelajar 💡
          </h2>
          <p className="text-blue-100 text-lg leading-relaxed mb-8">
            Catat, Pahami, Hafal, dan Capai<br />Prestasimu Lebih Mudah!
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap gap-3">
            {[
              { icon: '📝', label: 'Catatan Digital' },
              { icon: '🃏', label: 'Flashcard Cerdas' },
              { icon: '📚', label: 'Terorganisir per Mata Pelajaran' },
              { icon: '🎯', label: 'Belajar Lebih Terarah' },
            ].map(f => (
              <span key={f.label}
                className="flex items-center gap-2 bg-white/15 text-white text-sm
                           font-medium px-4 py-2 rounded-full backdrop-blur-sm">
                <span>{f.icon}</span>
                {f.label}
              </span>
            ))}
          </div>
        </div>

        {/* Illustration placeholder area */}
        <div className="relative z-10 flex justify-center">
          <div className="bg-white/10 rounded-3xl p-8 text-center backdrop-blur-sm">
            <div className="text-8xl mb-3">👩‍💻</div>
            <p className="text-white/80 text-sm italic font-medium">
              "Catatan yang rapi hari ini,<br/>adalah kunci sukses di masa depan."
            </p>
          </div>
        </div>
      </div>

      {/* ── Right Panel (Form) ── */}
      <div className="flex-1 bg-white flex flex-col justify-center items-center p-8 lg:p-12">
        {/* Mobile Logo */}
        <div className="lg:hidden flex items-center gap-2 mb-8 self-start">
          <div className="w-9 h-9 bg-navy-700 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <span className="font-bold text-navy-900">Buku Catatan Online</span>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-md animate-fade-in">
          <Outlet />
        </div>

        {/* Footer */}
        <p className="mt-8 text-xs text-slate-400 text-center">
          © 2025 Buku Catatan Online. Dibuat dengan ❤️ untuk pelajar Indonesia.
        </p>
      </div>
    </div>
  )
}
