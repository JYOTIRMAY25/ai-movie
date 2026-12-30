import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Film, Loader2 } from 'lucide-react';
import { GoldButton } from '../components/GoldButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { pushToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength =
    password.length === 0
      ? 0
      : password.length >= 10 && /[A-Z]/.test(password) && /\d/.test(password)
        ? 3
        : password.length >= 8
          ? 2
          : 1;

  const strengthLabels = ['', 'Weak', 'Moderate', 'Strong'];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (cleanName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await register(cleanName, cleanEmail, password);
      pushToast('Account created', `Welcome to CineVerse AI, ${created.name}`, 'success');
      navigate('/profile');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create account right now.';
      setError(msg);
      pushToast('Registration failed', msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form Side */}
      <div className="order-2 flex flex-col items-center justify-center px-6 pb-20 pt-28 md:px-12 lg:order-1">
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

          <p className="cv-eyebrow mb-2">Join the Screening Room</p>
          <h1 className="font-display text-3xl font-medium md:text-4xl" style={{ color: 'var(--text)' }}>
            Create Account
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            Save watchlists, write reviews, and personalize recommendations across Bollywood,
            regional, and world cinema.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={name}
                disabled={submitting}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                placeholder="Elena Rostova"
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
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                disabled={submitting}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="you@example.com"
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
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  disabled={submitting}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Minimum 8 characters"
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
              {password.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex flex-1 gap-1.5">
                    {[1, 2, 3].map((step) => (
                      <div
                        key={step}
                        className="h-1 flex-1 rounded-full"
                        style={{
                          backgroundColor: strength >= step ? 'var(--accent)' : 'var(--border)',
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {strengthLabels[strength]}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                disabled={submitting}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  setError(null);
                }}
                placeholder="Repeat password"
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors focus:border-[var(--accent)] disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              />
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

            <div className="pt-2">
              <GoldButton type="submit" size="lg" fullWidth disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating Account…
                  </>
                ) : (
                  'Create Account'
                )}
              </GoldButton>
            </div>
          </form>

          <p className="mt-7 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-medium hover:underline" style={{ color: 'var(--accent)' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Editorial Artwork Side */}
      <div className="cv-film-grain relative order-1 hidden overflow-hidden lg:order-2 lg:block">
        <img src="/assets/hero-interstellar.jpg" alt="" className="h-full w-full object-cover" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,16,15,0.4) 0%, rgba(16,16,15,0.88) 100%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 z-10 p-14">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
            Discover Stories. Find Your Cinema.
          </p>
          <h2 className="max-w-md font-display text-4xl font-medium leading-tight text-[#F5F1E8]">
            Curate the cinema that defines your taste.
          </h2>
        </div>
      </div>
    </div>
  );
}
