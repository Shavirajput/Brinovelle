import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { BRAND_IMAGES } from '../data/catalog';
import { validateForgotPasswordForm } from '../utils/auth';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetResult, setResetResult] = useState<{
    email: string;
    demoResetToken: string;
  } | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateForgotPasswordForm(email);
    if (!validation.valid) {
      setError(validation.error ?? 'Please enter a valid email address.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const result = await requestPasswordReset(email);
      setResetResult({ email: result.email, demoResetToken: result.demoResetToken });
    } catch {
      setError('Unable to initiate the demo reset flow. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account Recovery · Demo Flow"
      title="Reset your password."
      subtitle="Enter the email address registered with your account to generate a single-use demo recovery link."
      image={BRAND_IMAGES.tailoring}
      imageAlt="Brinovelle contemporary tailoring photographed in soft London studio light"
      imageCaption="Account Security · Brinovelle"
    >
      {resetResult ? (
        <div role="status" aria-live="polite" className="space-y-6">
          <div className="border border-[#B8AA9D] bg-[#EFE9DF] p-5 space-y-3">
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#6F5730]">
              Demo Recovery Ready
            </p>
            <p className="font-editorial text-2xl text-[#191719]">
              Recovery link prepared for {resetResult.email}
            </p>
            <p className="text-xs text-[#524B4C] leading-relaxed">
              Because this storefront uses a local demo authentication adapter,{' '}
              <span className="text-[#191719] font-medium">no email has been sent</span>. In a
              production deployment, a time-limited reset email would be dispatched via a secure
              backend provider.
            </p>
          </div>

          <div className="space-y-3">
            <Link
              to={`/reset-password?token=${encodeURIComponent(resetResult.demoResetToken)}`}
              className="block w-full text-center py-3.5 px-6 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#451620] transition-colors"
            >
              Continue to Demo Password Reset
            </Link>

            <button
              type="button"
              onClick={() => {
                setResetResult(null);
                setEmail('');
              }}
              className="w-full py-3 px-6 border border-[#B8AA9D] text-[#191719] text-xs tracking-[0.14em] uppercase hover:border-[#191719] transition-colors cursor-pointer"
            >
              Use a Different Email
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="forgot-email"
              className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
            >
              Email Address{' '}
              <span aria-hidden="true" className="text-[#5A1F2B]">
                *
              </span>
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="client@example.com"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'forgot-email-error' : undefined}
              className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
            />
            {error && (
              <p id="forgot-email-error" role="alert" className="text-xs text-[#5A1F2B]">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#451620] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Preparing Reset Link...' : 'Send Reset Link'}
          </button>
        </form>
      )}

      <div className="pt-5 border-t border-[#B8AA9D]/50 text-center">
        <Link
          to="/login"
          className="text-xs tracking-[0.1em] uppercase text-[#191719] hover:text-[#5A1F2B] underline underline-offset-4 transition-colors"
        >
          Back to Sign In
        </Link>
      </div>
    </AuthLayout>
  );
}
