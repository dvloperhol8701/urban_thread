import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email address or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 8 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled. Please try again when ready.';
    case 'auth/operation-not-allowed':
      return 'Email & password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). Please enable it or use Continue with Google.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : 'Unable to complete authentication. Please try again.';
  }
}

function getRedirectTarget(query: string): string {
  const params = new URLSearchParams(query);
  return params.get('redirect') === 'checkout' ? '/cart?checkout=1' : '/account';
}

export function SignInPage() {
  const { navigate, query, isSignedIn, authReady, signInWithEmail, signInWithGoogle, sendResetEmail } =
    useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const isCheckoutRedirect = new URLSearchParams(query).get('redirect') === 'checkout';

  useEffect(() => {
    if (authReady && isSignedIn) {
      navigate(getRedirectTarget(query));
    }
  }, [authReady, isSignedIn, navigate, query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || loading) return;
    setError('');
    setForgotMsg('');
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      navigate(getRedirectTarget(query));
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (googleLoading || loading) return;
    setError('');
    setForgotMsg('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate(getRedirectTarget(query));
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleForgot = async () => {
    setError('');
    setForgotMsg('');
    if (!email.trim()) {
      setError('Enter your email address above first so we can send a reset link.');
      return;
    }
    try {
      await sendResetEmail(email);
      setForgotMsg('If an account exists for that email, a password reset link has been sent.');
    } catch (err) {
      setError(formatAuthError(err));
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-gutter-lg py-section">
      <div className="ut-fade-up w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl lg:p-gutter-2xl flex flex-col gap-gutter-xl">
        <header className="text-center flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
            Client Access
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface">
            Sign In
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {isCheckoutRedirect
              ? 'Sign in or create an account so your order and shipping address remain private to your profile.'
              : 'Access your private profile, saved shipping address, and verified order history.'}
          </p>
        </header>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading || loading}
          className="ut-btn w-full inline-flex items-center justify-center gap-gutter-sm border border-light-primary text-light-primary bg-transparent px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary font-label text-label-md cursor-pointer disabled:opacity-60"
        >
          {googleLoading ? (
            <>
              <Loader2 className="w-4 h-4 ut-spinner" />
              <span>Connecting...</span>
            </>
          ) : (
            <span>Continue with Google</span>
          )}
        </button>

        <div className="flex items-center gap-gutter-md">
          <span className="flex-1 h-px bg-light-outline-variant" />
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Or with email
          </span>
          <span className="flex-1 h-px bg-light-outline-variant" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
              Email Address
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              autoComplete="email"
              className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
          </label>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="login-password"
              className="font-label text-label-md text-light-on-surface uppercase tracking-wider"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="login-password"
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-md pr-gutter-2xl py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPw ? 'Hide password' : 'Show password'}
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-gutter-sm inline-flex items-center justify-center w-8 h-8 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                {showPw ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-gutter-sm">
            <label className="inline-flex items-center gap-gutter-xs cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-charcoal w-4 h-4"
              />
              <span className="font-body text-body-sm text-light-on-surface">
                Remember me
              </span>
            </label>
            <button
              type="button"
              onClick={handleForgot}
              className="font-body text-body-sm text-light-on-surface-variant hover:text-light-on-surface underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          {error && (
            <p className="font-body text-body-sm text-light-error bg-light-error-container p-gutter-sm border border-light-error/30">
              {error}
            </p>
          )}

          {forgotMsg && (
            <p className="font-body text-body-sm text-success bg-light-surface-container-low p-gutter-sm border border-light-outline-variant">
              {forgotMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="ut-btn w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary-container font-label text-label-lg cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ut-spinner" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="border-t border-light-outline-variant pt-gutter-lg text-center flex flex-col gap-gutter-sm">
          <p className="font-body text-body-md text-light-on-surface-variant">
            New to URBAN THREAD?
          </p>
          <button
            type="button"
            onClick={() => navigate(isCheckoutRedirect ? '/register?redirect=checkout' : '/register')}
            className="ut-btn w-full inline-flex items-center justify-center border border-light-primary text-light-primary bg-transparent px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}

export function CreateAccountPage() {
  const { navigate, query, isSignedIn, authReady, registerWithEmail, signInWithGoogle } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const isCheckoutRedirect = new URLSearchParams(query).get('redirect') === 'checkout';

  useEffect(() => {
    if (authReady && isSignedIn) {
      navigate(getRedirectTarget(query));
    }
  }, [authReady, isSignedIn, navigate, query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (password !== confirm) {
      setError('Passwords do not match. Please verify and try again.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await registerWithEmail(name, email, password);
      navigate(getRedirectTarget(query));
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (googleLoading || loading) return;
    setError('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate(getRedirectTarget(query));
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-gutter-lg py-section">
      <div className="ut-fade-up w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl lg:p-gutter-2xl flex flex-col gap-gutter-xl">
        <header className="text-center flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
            Private Membership
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface">
            Create Account
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Join URBAN THREAD for private order tracking, saved shipping addresses, and seamless checkout.
          </p>
        </header>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading || loading}
          className="ut-btn w-full inline-flex items-center justify-center gap-gutter-sm border border-light-primary text-light-primary bg-transparent px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary font-label text-label-md cursor-pointer disabled:opacity-60"
        >
          {googleLoading ? (
            <>
              <Loader2 className="w-4 h-4 ut-spinner" />
              <span>Connecting...</span>
            </>
          ) : (
            <span>Continue with Google</span>
          )}
        </button>

        <div className="flex items-center gap-gutter-md">
          <span className="flex-1 h-px bg-light-outline-variant" />
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Or with email
          </span>
          <span className="flex-1 h-px bg-light-outline-variant" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
              Full Name
            </span>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              autoComplete="name"
              className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
              Email Address
            </span>
            <input
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              autoComplete="email"
              className="w-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
          </label>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="reg-password"
              className="font-label text-label-md text-light-on-surface uppercase tracking-wider"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="reg-password"
                type={showPw ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                className="w-full bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-md pr-gutter-2xl py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPw ? 'Hide password' : 'Show password'}
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-gutter-sm inline-flex items-center justify-center w-8 h-8 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                {showPw ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="reg-confirm"
              className="font-label text-label-md text-light-on-surface uppercase tracking-wider"
            >
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                required
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter password"
                autoComplete="new-password"
                className="w-full bg-light-surface-container-lowest border border-light-outline-variant pl-gutter-md pr-gutter-2xl py-gutter-sm rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                onClick={() => setShowConfirm((s) => !s)}
                className="absolute right-gutter-sm inline-flex items-center justify-center w-8 h-8 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                {showConfirm ? (
                  <EyeOff className="w-[18px] h-[18px]" />
                ) : (
                  <Eye className="w-[18px] h-[18px]" />
                )}
              </button>
            </div>
          </div>

          <label className="inline-flex items-start gap-gutter-sm cursor-pointer pt-gutter-xs">
            <input
              type="checkbox"
              required
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-1 accent-charcoal w-4 h-4"
            />
            <span className="font-body text-body-sm text-light-on-surface-variant">
              I agree to the{' '}
              <button type="button" onClick={() => navigate('/collection')} className="underline text-light-on-surface cursor-pointer">
                Terms &amp; Conditions
              </button>{' '}
              and{' '}
              <button type="button" onClick={() => navigate('/collection')} className="underline text-light-on-surface cursor-pointer">
                Privacy Policy
              </button>
              .
            </span>
          </label>

          {error && (
            <p className="font-body text-body-sm text-light-error bg-light-error-container p-gutter-sm border border-light-error/30">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="ut-btn w-full mt-gutter-sm inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary-container font-label text-label-lg cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ut-spinner" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <div className="border-t border-light-outline-variant pt-gutter-lg text-center flex flex-col gap-gutter-sm">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Already have an account?
          </p>
          <button
            type="button"
            onClick={() => navigate(isCheckoutRedirect ? '/login?redirect=checkout' : '/login')}
            className="ut-btn w-full inline-flex items-center justify-center border border-light-primary text-light-primary bg-transparent px-gutter-xl py-gutter-md rounded-none uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
