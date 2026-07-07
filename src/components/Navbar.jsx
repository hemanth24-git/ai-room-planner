import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="h-8 w-8">
        <rect width="32" height="32" rx="7" fill="#3c5f34" />
        <rect x="7" y="7" width="18" height="18" rx="2" fill="none" stroke="#fff" strokeWidth="2" />
        <rect x="7" y="7" width="8" height="6" rx="1" fill="#8bb27e" />
        <rect x="17" y="15" width="8" height="10" rx="1" fill="#8bb27e" />
      </svg>
      <span className="text-lg font-extrabold tracking-tight text-ink">AI Room Planner</span>
    </Link>
  )
}

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleSignOut() {
    await signOut()
    toast.info('Signed out')
    navigate('/signin')
  }

  const initials = (profile?.name || user?.email || '?').trim().charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/70 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        {user ? (
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/dashboard" className="hidden text-sm font-medium text-slate-300 hover:text-ink sm:block">
              Dashboard
            </Link>
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white"
                aria-label="User menu"
              >
                {initials}
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-xl animate-fade-in">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold text-white">{profile?.name || 'Account'}</p>
                      <p className="truncate text-xs text-slate-400">{user.email}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 sm:hidden"
                    >
                      Dashboard
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-400 hover:bg-red-500/10"
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/signin" className="btn-ghost">
              Sign In
            </Link>
            <Link to="/signup" className="btn-primary">
              Get Started
            </Link>
          </div>
        )}
      </nav>
    </header>
  )
}
