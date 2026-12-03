import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { PasswordInput } from '../components/auth/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { BRAND_IMAGES } from '../data/catalog';
import { validateSignupForm } from '../utils/auth';

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    acceptedTerms?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const validation = validateSignupForm({
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await signUp({
        firstName,
        lastName,
        email,
        password,
        marketingOptIn,
      });
      setPassword('');
      setConfirmPassword('');
      navigate('/account', { replace: true });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account right now. Please try again.'
      );
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="New Client · Demo Registration"
      title="Create your account."
      subtitle="Save preferred silhouettes, keep delivery addresses on file and review seasonal edits."
      image={BRAND_IMAGES.outerLayers}
      imageAlt="Brinovelle warm-stone double-faced belted wool coat worn over a minimalist black slip dress"
      imageCaption="Brinovelle Client Services · London"
    >
      {formError && (
        <div
          role="alert"
          className="border border-[#5A1F2B]/50 bg-[#5A1F2B]/5 px-4 py-3.5 text-xs text-[#5A1F2B] leading-relaxed"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="signup-first-name"
              className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
            >
              First Name{' '}
              <span aria-hidden="true" className="text-[#5A1F2B]">
                *
              </span>
            </label>
            <input
              id="signup-first-name"
              type="text"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                if (fieldErrors.firstName)
                  setFieldErrors((prev) => ({ ...prev, firstName: undefined }));
              }}
              placeholder="Eleanor"
              aria-invalid={Boolean(fieldErrors.firstName)}
              aria-describedby={fieldErrors.firstName ? 'signup-first-name-error' : undefined}
              className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
            />
            {fieldErrors.firstName && (
              <p id="signup-first-name-error" role="alert" className="text-xs text-[#5A1F2B]">
                {fieldErrors.firstName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="signup-last-name"
              className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
            >
              Last Name{' '}
              <span aria-hidden="true" className="text-[#5A1F2B]">
                *
              </span>
            </label>
            <input
              id="signup-last-name"
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                if (fieldErrors.lastName)
                  setFieldErrors((prev) => ({ ...prev, lastName: undefined }));
              }}
              placeholder="Vance"
              aria-invalid={Boolean(fieldErrors.lastName)}
              aria-describedby={fieldErrors.lastName ? 'signup-last-name-error' : undefined}
              className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
            />
            {fieldErrors.lastName && (
              <p id="signup-last-name-error" role="alert" className="text-xs text-[#5A1F2B]">
                {fieldErrors.lastName}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="signup-email"
            className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
          >
            Email Address{' '}
            <span aria-hidden="true" className="text-[#5A1F2B]">
              *
            </span>
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              if (formError) setFormError(null);
            }}
            placeholder="eleanor@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
            className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
          />
          {fieldErrors.email && (
            <p id="signup-email-error" role="alert" className="text-xs text-[#5A1F2B]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="signup-password"
          label="Password"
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
          id="signup-confirm-password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            if (fieldErrors.confirmPassword)
              setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
          }}
          error={fieldErrors.confirmPassword}
          autoComplete="new-password"
          placeholder="Re-enter your password"
        />

        <div className="space-y-3 pt-2">
          <div className="space-y-1">
            <label className="flex items-start gap-2.5 text-xs text-[#191719] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (fieldErrors.acceptedTerms)
                    setFieldErrors((prev) => ({ ...prev, acceptedTerms: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.acceptedTerms)}
                aria-describedby={fieldErrors.acceptedTerms ? 'signup-terms-error' : undefined}
                className="mt-0.5 w-4 h-4 accent-[#5A1F2B] cursor-pointer shrink-0"
              />
              <span className="leading-relaxed">
                I accept Brinovelle&apos;s{' '}
                <Link
                  to="/help"
                  className="underline underline-offset-4 hover:text-[#5A1F2B] transition-colors"
                >
                  Terms &amp; Conditions and Client Care Policies
                </Link>
                .{' '}
                <span aria-hidden="true" className="text-[#5A1F2B]">
                  *
                </span>
              </span>
            </label>
            {fieldErrors.acceptedTerms && (
              <p id="signup-terms-error" role="alert" className="text-xs text-[#5A1F2B]">
                {fieldErrors.acceptedTerms}
              </p>
            )}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#524B4C] cursor-pointer">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#5A1F2B] cursor-pointer shrink-0"
            />
            <span className="leading-relaxed">
              Receive seasonal collection releases, style notes and private previews by email
              (optional, simulated preference).
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#451620] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <div className="pt-5 border-t border-[#B8AA9D]/50 text-center">
        <p className="text-xs text-[#524B4C]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-[#191719] font-medium hover:text-[#5A1F2B] underline underline-offset-4 transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
