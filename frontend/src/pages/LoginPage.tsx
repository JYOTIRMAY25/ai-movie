import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Film, Loader2 } from 'lucide-react';
import { GoldButton } from '../components/GoldButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();
  const { pushToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    if (!cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const signedIn = await login(cleanEmail, password);
      pushToast('Welcome back', `Signed in as ${signedIn.name}`, 'success');
      navigate('/profile');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in right now.';
      setError(msg);
      pushToast('Sign in failed', msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Editorial Artwork Side */}
      <div className="cv-film-grain relative hidden overflow-hidden lg:block">
        <img src="/assets/hero-spotlight.jpg" alt="" className="h-full w-full object-cover" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,16,15,0.48) 0%, rgba(16,16,15,0.88) 100%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 z-10 p-14">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
            CineVerse AI Membership
          </p>
          <h2 className="max-w-md font-display text-4xl font-medium leading-tight text-[#F5F1E8]">
            A quiet sanctuary for stories worth remembering.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#CBC5B8]">
            Sync your watchlists, ratings, reviews, and regional cinema preferences across every
            session.
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex flex-col items-center justify-center px-6 pb-20 pt-28 md:px-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-2.5">
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
              style={{
                borderColor: 'var(--accent-border)',
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Film size={16} />
            </span>
            <span className="font-display text-xl font-semibold" style={{ color: 'var(--text)' }}>
              CineVerse{' '}
              <span className="font-sans text-xs tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                AI
              </span>
            </span>
          </Link>

          <p className="cv-eyebrow mb-2">Welcome Back</p>
          <h1 className="font-display text-3xl font-medium md:text-4xl" style={{ color: 'var(--text)' }}>
            Sign In
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            {isAuthenticated && user
              ? `Currently signed in as ${user.email}.`
              : 'Enter your credentials to access your personal screening room.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="you@example.com"
                disabled={submitting}
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors focus:border-[var(--accent)] disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Enter your password"
                  disabled={submitting}
                  className="w-full rounded-xl border px-4 py-3 pr-11 text-sm outline-none transition-colors focus:border-[var(--accent)] disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="rounded-xl border px-4 py-3 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'rgba(212, 123, 113, 0.35)',
                  color: 'var(--danger)',
                }}
                role="alert"
              >
                {error}
              </div>
            )}

            <GoldButton type="submit" size="lg" fullWidth disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Signing In…
                </>
              ) : (
                'Sign In'
              )}
            </GoldButton>
          </form>

          <p className="mt-7 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            New to CineVerse AI?{' '}
            <Link to="/register" className="font-medium hover:underline" style={{ color: 'var(--accent)' }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
