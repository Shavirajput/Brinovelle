import { useState } from 'react';
import { Link } from 'react-router-dom';
import { validateContactEnquiry } from '../utils/commerce';

const ENQUIRY_TOPICS = [
  'Sizing & Fit Advice',
  'Delivery & International Duties',
  'Order & Returns Enquiry',
  'Press & Editorial',
  'General House Enquiry',
] as const;

const CONTACT_CHANNELS = [
  {
    label: 'Client Services',
    detail: 'clientcare@brinovelle.example',
    meta: 'Monday – Friday, 09:00 – 18:00 GMT',
    description:
      'Garment measurements, styling recommendations, delivery timelines and returns assistance across the UK, US and Europe.',
  },
  {
    label: 'Press & Partnerships',
    detail: 'press@brinovelle.example',
    meta: 'Editorial & Creator Enquiries',
    description:
      'Lookbook imagery, seasonal collection notes, sample requests and partnership proposals.',
  },
  {
    label: 'London Studio',
    detail: '14 Conduit Mews, Marylebone, London W1G',
    meta: 'Illustrative Studio Address · By Appointment',
    description:
      'Private wardrobe consultations and archive viewings for press and retail partners.',
  },
];

interface SubmittedEnquiry {
  reference: string;
  name: string;
  email: string;
  topic: string;
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<string>(ENQUIRY_TOPICS[0]);
  const [orderRef, setOrderRef] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    topic?: string;
    message?: string;
  }>({});
  const [submitted, setSubmitted] = useState<SubmittedEnquiry | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = validateContactEnquiry({ name, email, topic, message });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    setSubmitted({
      reference: `BRV-INQ-${suffix}`,
      name: name.trim(),
      email: email.trim(),
      topic,
    });
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setTopic(ENQUIRY_TOPICS[0]);
    setOrderRef('');
    setMessage('');
    setErrors({});
    setSubmitted(null);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 space-y-14">
      {/* Page Header */}
      <div className="pb-10 border-b border-[#B8AA9D]/50 max-w-2xl space-y-3">
        <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
          Client Services · London
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#191719] leading-[1.08] text-balance">
          Get in touch with the house.
        </h1>
        <p className="text-sm sm:text-base text-[#524B4C] leading-relaxed">
          For sizing guidance, garment specifications, international shipping enquiries or press
          requests, reach our London team using the details or enquiry form below.
        </p>
      </div>

      {/* Main Split: Directory + Enquiry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Direct Channels */}
        <section aria-labelledby="channels-heading" className="lg:col-span-5 space-y-10">
          <h2 id="channels-heading" className="sr-only">
            Direct Contact Channels
          </h2>

          <dl className="divide-y divide-[#B8AA9D]/50 border-b border-[#B8AA9D]/50">
            {CONTACT_CHANNELS.map((channel) => (
              <div key={channel.label} className="py-6 first:pt-0 space-y-2">
                <dt className="text-[11px] tracking-[0.16em] uppercase text-[#5A1F2B]">
                  {channel.label}
                </dt>
                <dd className="space-y-1.5">
                  <p className="font-editorial text-2xl text-[#191719] break-words">
                    {channel.detail}
                  </p>
                  <p className="text-xs tracking-[0.08em] uppercase text-[#524B4C]">
                    {channel.meta}
                  </p>
                  <p className="text-sm text-[#524B4C] leading-relaxed pt-1">
                    {channel.description}
                  </p>
                </dd>
              </div>
            ))}
          </dl>

          {/* Helpful Self-Service Shortcuts */}
          <div className="space-y-3">
            <h3 className="text-xs tracking-[0.14em] uppercase text-[#191719]">
              Quick Reference
            </h3>
            <p className="text-sm text-[#524B4C] leading-relaxed">
              Looking for immediate details on regional shipping thresholds, duties or garment
              measurements?
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1">
              <Link
                to="/help"
                className="text-xs tracking-[0.14em] uppercase text-[#5A1F2B] border-b border-[#5A1F2B] pb-0.5 hover:text-[#191719] hover:border-[#191719] transition-colors whitespace-nowrap"
              >
                Delivery & Returns
              </Link>
              <Link
                to="/help#sizing"
                className="text-xs tracking-[0.14em] uppercase text-[#5A1F2B] border-b border-[#5A1F2B] pb-0.5 hover:text-[#191719] hover:border-[#191719] transition-colors whitespace-nowrap"
              >
                Fit & Size Guidance
              </Link>
            </div>
          </div>
        </section>

        {/* Enquiry Form Card */}
        <section
          aria-labelledby="enquiry-form-heading"
          className="lg:col-span-7 bg-[#EFE9DF]/70 border border-[#B8AA9D]/50 p-7 sm:p-10"
        >
          {submitted ? (
            <div className="py-6 space-y-6" role="status" aria-live="polite">
              <div className="space-y-2">
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#6F5730]">
                  Simulated Enquiry Recorded
                </p>
                <h2
                  id="enquiry-form-heading"
                  className="font-editorial text-3xl sm:text-4xl text-[#191719]"
                >
                  Thank you, {submitted.name}.
                </h2>
                <p className="text-sm text-[#524B4C] leading-relaxed">
                  Your illustrative enquiry regarding <span className="text-[#191719]">{submitted.topic}</span>{' '}
                  has been recorded locally in this demo storefront under reference{' '}
                  <span className="text-[#191719] font-medium tabular-nums">
                    {submitted.reference}
                  </span>
                  . No email has been sent to {submitted.email}.
                </p>
              </div>

              <div className="pt-4 border-t border-[#B8AA9D]/50 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-3 bg-[#191719] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#5A1F2B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Send Another Enquiry
                </button>
                <Link
                  to="/shop"
                  className="px-6 py-3 border border-[#191719] text-[#191719] text-xs tracking-[0.14em] uppercase hover:bg-[#191719] hover:text-[#F6F1EA] transition-colors whitespace-nowrap"
                >
                  Browse Collections
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2 pb-5 border-b border-[#B8AA9D]/50">
                <h2
                  id="enquiry-form-heading"
                  className="font-editorial text-3xl text-[#191719]"
                >
                  Send an Enquiry
                </h2>
                <p className="text-sm text-[#524B4C]">
                  Our London client care team aims to respond within one working day.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                    >
                      Full Name <span aria-hidden="true" className="text-[#5A1F2B]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="Clara Holloway"
                      className="w-full bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 py-2.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
                    />
                    {errors.name && (
                      <p id="contact-name-error" role="alert" className="text-xs text-[#5A1F2B]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                    >
                      Email Address <span aria-hidden="true" className="text-[#5A1F2B]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="clara@example.com"
                      className="w-full bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 py-2.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
                    />
                    {errors.email && (
                      <p id="contact-email-error" role="alert" className="text-xs text-[#5A1F2B]">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                    >
                      Enquiry Topic <span aria-hidden="true" className="text-[#5A1F2B]">*</span>
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => {
                        setTopic(e.target.value);
                        if (errors.topic) setErrors((prev) => ({ ...prev, topic: undefined }));
                      }}
                      aria-invalid={Boolean(errors.topic)}
                      aria-describedby={errors.topic ? 'contact-topic-error' : undefined}
                      className="w-full bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 py-2.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none cursor-pointer"
                    >
                      {ENQUIRY_TOPICS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                    {errors.topic && (
                      <p id="contact-topic-error" role="alert" className="text-xs text-[#5A1F2B]">
                        {errors.topic}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-order"
                      className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                    >
                      Order Reference <span className="text-[#524B4C] normal-case">(Optional)</span>
                    </label>
                    <input
                      id="contact-order"
                      type="text"
                      value={orderRef}
                      onChange={(e) => setOrderRef(e.target.value)}
                      placeholder="e.g. BRV-DEMO-4821"
                      className="w-full bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 py-2.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                  >
                    Message <span aria-hidden="true" className="text-[#5A1F2B]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    placeholder="Share garment names, preferred sizing, or how our team can assist..."
                    className="w-full bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 py-2.5 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none resize-y"
                  />
                  {errors.message && (
                    <p id="contact-message-error" role="alert" className="text-xs text-[#5A1F2B]">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2 space-y-3">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#451620] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Send Enquiry
                  </button>
                  <p className="text-[11px] text-[#524B4C] leading-relaxed">
                    Illustrative demo form — enquiries generate a local confirmation reference and
                    are not transmitted externally.
                  </p>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
