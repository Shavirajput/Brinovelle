import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { PasswordInput } from '../components/auth/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { BRAND_IMAGES } from '../data/catalog';
import { validateResetPasswordForm } from '../utils/auth';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const { validateResetToken, confirmPasswordReset } = useAuth();

  const [tokenState, setTokenState] = useState<'checking' | 'valid' | 'invalid'>('checking');
  const [accountEmail, setAccountEmail] = useState<string>('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirmPassword?: string }>(
    {}
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completedEmail, setCompletedEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    validateResetToken(token).then((result) => {
      if (!active) return;
      if (result.valid && result.email) {
        setAccountEmail(result.email);
        setTokenState('valid');
      } else {
        setTokenState('invalid');
      }
    });
    return () => {
      active = false;
    };
  }, [token, validateResetToken]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const validation = validateResetPasswordForm(password, confirmPassword);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const result = await confirmPasswordReset(token, password);
      setPassword('');
      setConfirmPassword('');
      setCompletedEmail(result.email);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to update password. Please request a new link.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account Recovery · Demo Authentication"
      title="Choose a new password."
      subtitle={
        tokenState === 'valid' && accountEmail
          ? `Set a new password for ${accountEmail}.`
          : 'Create a strong new password for your Brinovelle demo account.'
      }
      image={BRAND_IMAGES.dresses}
      imageAlt="Brinovelle sleeveless oxblood crepe midi dress photographed against a porcelain wall"
      imageCaption="Account Security · London"
    >
      {completedEmail ? (
        <div role="status" aria-live="polite" className="space-y-6">
          <div className="border border-[#B8AA9D] bg-[#EFE9DF] p-5 space-y-2.5">
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#6F5730]">
              Password Updated
            </p>
            <h2 className="font-editorial text-2xl text-[#191719]">
              Your demo password has been reset.
            </h2>
            <p className="text-xs text-[#524B4C] leading-relaxed">
              Your new password verifier has been saved for {completedEmail}. You may now sign in
              using your updated credentials.
            </p>
          </div>

          <Link
            to="/login"
            state={{ message: 'Password updated. Please sign in with your new password.' }}
            className="block w-full text-center py-3.5 px-6 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#451620] transition-colors"
          >
            Return to Sign In
          </Link>
        </div>
      ) : tokenState === 'checking' ? (
        <p className="text-xs tracking-[0.14em] uppercase text-[#524B4C] py-6">
          Verifying recovery link...
        </p>
      ) : tokenState === 'invalid' ? (
        <div className="space-y-5">
          <div
            role="alert"
            className="border border-[#5A1F2B]/50 bg-[#5A1F2B]/5 p-5 space-y-2 text-xs text-[#5A1F2B] leading-relaxed"
          >
            <p className="font-medium uppercase tracking-[0.12em]">
              Recovery Link Missing or Expired
            </p>
            <p>
              This password reset session is no longer active. Request a fresh demo recovery link to
              continue.
            </p>
          </div>

          <Link
            to="/forgot-password"
            className="block w-full text-center py-3.5 px-6 bg-[#191719] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#5A1F2B] transition-colors"
          >
            Request New Reset Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {formError && (
            <div
              role="alert"
              className="border border-[#5A1F2B]/50 bg-[#5A1F2B]/5 px-4 py-3.5 text-xs text-[#5A1F2B] leading-relaxed"
            >
              {formError}
            </div>
          )}

          <PasswordInput
            id="reset-password"
            label="New Password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={fieldErrors.password}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            hint="Use at least 8 characters including a letter and a number."
          />

          <PasswordInput
            id="reset-confirm-password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(val) => {
              setConfirmPassword(val);
              if (fieldErrors.confirmPassword)
                setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }}
            error={fieldErrors.confirmPassword}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#451620] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Updating Password...' : 'Reset Password'}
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
