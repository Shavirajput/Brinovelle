import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { PasswordInput } from '../components/auth/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { BRAND_IMAGES } from '../data/catalog';
import { validateLoginForm } from '../utils/auth';

export function LoginPage() {
  const { signIn, signInWithDemoProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string; message?: string } | null;
  const redirectTarget =
    state?.from && state.from.startsWith('/') && !state.from.startsWith('//')
      ? state.from
      : '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const validation = validateLoginForm(email, password);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const signedIn = await signIn({ email, password, rememberMe });
      setPassword('');
      setSuccessMessage(`Welcome back, ${signedIn.firstName}. Opening your account...`);
      window.setTimeout(() => {
        navigate(redirectTarget, { replace: true });
      }, 280);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in right now. Please verify your details and try again.'
      );
      setSubmitting(false);
    }
  };

  const handleDemoAccess = async () => {
    setFormError(null);
    setFieldErrors({});
    setDemoLoading(true);
    try {
      const profile = await signInWithDemoProfile(rememberMe);
      setSuccessMessage(`Signed into illustrative account for ${profile.firstName} ${profile.lastName}.`);
      window.setTimeout(() => {
        navigate(redirectTarget, { replace: true });
      }, 220);
    } catch {
      setFormError('Unable to load the demo client account.');
      setDemoLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Client Access · Demo Authentication"
      title="Sign in to Brinovelle."
      subtitle="Access your personal details, illustrative order history, saved addresses and wardrobe wishlist."
      image={BRAND_IMAGES.heroCampaign}
      imageAlt="Brinovelle London wool overcoat campaign photographed along pale stone columns"
      imageCaption="Client Account · London"
    >
      {state?.message && !formError && !successMessage && (
        <div
          role="status"
          className="border border-[#B8AA9D] bg-[#EFE9DF] px-4 py-3 text-xs text-[#191719] leading-relaxed"
        >
          {state.message}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="border border-[#6F5730]/50 bg-[#EFE9DF] px-4 py-3.5 text-sm text-[#191719]"
        >
          {successMessage}
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="border border-[#5A1F2B]/50 bg-[#5A1F2B]/5 px-4 py-3.5 text-xs text-[#5A1F2B] leading-relaxed"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
          >
            Email Address{' '}
            <span aria-hidden="true" className="text-[#5A1F2B]">
              *
            </span>
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              if (formError) setFormError(null);
            }}
            placeholder="clara.holloway@brinovelle.example"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
            className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
          />
          {fieldErrors.email && (
            <p id="login-email-error" role="alert" className="text-xs text-[#5A1F2B]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          label="Password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
            if (formError) setFormError(null);
          }}
          error={fieldErrors.password}
          autoComplete="current-password"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2.5 text-xs text-[#191719] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-[#5A1F2B] cursor-pointer"
            />
            <span>Remember me on this browser</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-xs tracking-[0.06em] text-[#524B4C] hover:text-[#5A1F2B] underline underline-offset-4 transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting || demoLoading}
          className="w-full h-12 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#451620] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      {/* Transparent Demo Preview Sign-In */}
      <div className="pt-6 border-t border-[#B8AA9D]/50 space-y-4">
        <div className="space-y-2">
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
            Instant Demo Preview
          </p>
          <button
            type="button"
            onClick={handleDemoAccess}
            disabled={submitting || demoLoading}
            className="w-full h-11 border border-[#191719] text-[#191719] text-xs tracking-[0.14em] uppercase hover:bg-[#191719] hover:text-[#F6F1EA] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {demoLoading ? 'Entering Demo Account...' : 'Continue with Demo Client Profile'}
          </button>
        </div>

        <p className="text-xs text-[#524B4C] text-center pt-1">
          New to Brinovelle?{' '}
          <Link
            to="/signup"
            className="text-[#191719] font-medium hover:text-[#5A1F2B] underline underline-offset-4 transition-colors"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
