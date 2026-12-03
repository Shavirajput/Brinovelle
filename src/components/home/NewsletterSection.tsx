import { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { validateNewsletterInput } from '../../utils/commerce';

export function NewsletterSection() {
  const { trackEvent } = useStore();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; consent?: string }>({});
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateNewsletterInput(email, consent);

    if (!validation.valid) {
      setErrors({ email: validation.emailError, consent: validation.consentError });
      return;
    }

    setErrors({});
    trackEvent('newsletter_signup', {
      form_location: 'homepage_footer_dispatch',
      consent_confirmed: true,
    });
    setSubmittedEmail(email.trim());
    setEmail('');
    setConsent(false);
  };

  return (
    <section
      aria-labelledby="dispatch-heading"
      className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5">
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
            The Brinovelle Dispatch
          </p>
          <h2
            id="dispatch-heading"
            className="font-editorial text-3xl sm:text-4xl text-[#191719] mt-2"
          >
            Seasonal edits and wardrobe notes.
          </h2>
          <p className="mt-3 text-sm text-[#524B4C] leading-relaxed max-w-md">
            Receive quiet notice of seasonal collection releases, outfit guidance and private London
            pop-up previews. Unsubscribe at any time.
          </p>
        </div>

        <div className="lg:col-span-7 lg:pl-8">
          {submittedEmail ? (
            <div
              role="status"
              className="border border-[#B8AA9D] bg-[#EFE9DF] p-6 sm:p-8 space-y-2"
            >
              <p className="text-xs tracking-[0.14em] uppercase text-[#5A1F2B]">
                Demo Subscription Recorded
              </p>
              <p className="font-editorial text-2xl text-[#191719]">
                Thank you. {submittedEmail} has been noted for this illustrative preview.
              </p>
              <p className="text-xs text-[#524B4C]">
                No real marketing emails will be sent from this illustrative demo storefront.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="Enter your email address"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'newsletter-email-error' : undefined}
                    className="w-full h-12 px-4 bg-transparent border border-[#191719]/40 text-sm text-[#191719] placeholder:text-[#524B4C]/75 focus:border-[#5A1F2B] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="h-12 px-8 bg-[#191719] text-[#F6F1EA] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#5A1F2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Subscribe
                </button>
              </div>

              {errors.email && (
                <p id="newsletter-email-error" role="alert" className="text-xs text-[#5A1F2B]">
                  {errors.email}
                </p>
              )}

              <div className="space-y-1.5">
                <label className="flex items-start gap-3 text-xs text-[#524B4C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
                    }}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? 'newsletter-consent-error' : undefined}
                    className="mt-0.5 w-4 h-4 accent-[#5A1F2B] cursor-pointer shrink-0"
                  />
                  <span className="leading-relaxed">
                    I agree to receive illustrative Brinovelle style notes and collection updates
                    (simulated demo subscription form).
                  </span>
                </label>

                {errors.consent && (
                  <p id="newsletter-consent-error" role="alert" className="text-xs text-[#5A1F2B]">
                    {errors.consent}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
