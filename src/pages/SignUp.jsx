import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Spinner from '../components/Spinner'
import AuthShell from '../components/AuthShell'

export default function SignUp() {
  const { signUp } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }))
    setError('')
  }

  function validate() {
    if (!form.name.trim()) return 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Please enter a valid email address.'
    if (form.password.length < 6) return 'Password must be at least 6 characters.'
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const v = validate()
    if (v) {
      setError(v)
      return
    }
    setLoading(true)
    try {
      const data = await signUp(form)
      if (data?.session) {
        toast.success('Account created!')
        navigate('/dashboard')
      } else {
        // Email confirmation is enabled on the project.
        toast.info('Check your email to confirm your account, then sign in.')
        navigate('/signin')
      }
    } catch (err) {
      const msg = err?.message || 'Sign up failed.'
      setError(/already/i.test(msg) ? 'That email is already registered. Try signing in.' : msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell>
      <div className="card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-ink">Create your account</h1>
        <p className="mt-1 text-sm text-slate-400">Start planning smarter rooms in minutes.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" className="input" value={form.name} onChange={(e) => update('name', e.target.value)}
              placeholder="Jane Doe" autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="input" value={form.email}
              onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" className="input" value={form.password}
              onChange={(e) => update('password', e.target.value)} placeholder="At least 6 characters"
              autoComplete="new-password" />
          </div>

          {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? <Spinner label="Creating…" /> : 'Sign Up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/signin" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link>
        </p>
      </div>
    </AuthShell>
  )
}
