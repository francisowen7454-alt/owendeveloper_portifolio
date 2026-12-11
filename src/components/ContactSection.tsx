import { useState, type FormEvent } from 'react';
import { type FullPortfolioCopy } from '../data/portfolioData';

interface ContactSectionProps {
  t: FullPortfolioCopy;
}

export function ContactSection({ t }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const mailSubject = encodeURIComponent(`[Portfolio Inquiry] ${subject.trim()}`);
    const mailBody = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
    );
    window.location.href = `mailto:francisowen.7454@gmail.com?subject=${mailSubject}&body=${mailBody}`;
    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setSubmitted(false);
  };

  return (
    <section
      id="contact"
      className="py-section-sm md:py-section-lg bg-surface-container-low border-t border-outline-variant flex-1"
    >
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Direct Contact Channels */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-[12px] leading-[16px] text-primary uppercase tracking-wider">
              {t.contactKicker}
            </span>
            <h2 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] md:tracking-[-0.8px] font-bold text-on-surface">
              {t.contactTitle}
            </h2>
            <p className="font-body text-[15px] md:text-[16px] leading-[24px] text-on-surface-variant">
              {t.contactSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <a
              href="https://wa.me/255759237454"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-gutter-md p-gutter-md rounded-2xl bg-surface-container-lowest border border-outline-variant hover:border-primary transition-colors duration-150"
            >
              <div className="w-11 h-11 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  chat
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                  {t.whatsappLabel}
                </span>
                <span className="font-mono text-[14px] leading-[20px] text-on-surface tabular-nums">
                  +255759237454
                </span>
              </div>
            </a>

            <a
              href="mailto:francisowen.7454@gmail.com"
              className="flex items-center gap-gutter-md p-gutter-md rounded-2xl bg-surface-container-lowest border border-outline-variant hover:border-primary transition-colors duration-150"
            >
              <div className="w-11 h-11 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  mail
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                  {t.emailLabel}
                </span>
                <span className="font-mono text-[14px] leading-[20px] text-on-surface break-all">
                  francisowen.7454@gmail.com
                </span>
              </div>
            </a>

            <a
              href="https://github.com/francisowen7454-alt"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-gutter-md p-gutter-md rounded-2xl bg-surface-container-lowest border border-outline-variant hover:border-primary transition-colors duration-150"
            >
              <div className="w-11 h-11 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
                </svg>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                  GitHub
                </span>
                <span className="font-mono text-[14px] leading-[20px] text-on-surface break-all">
                  github.com/francisowen7454-alt
                </span>
              </div>
            </a>
          </div>
        </div>

        {/* Right: Contact Form Card */}
        <div className="lg:col-span-7">
          <div className="p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-sm">
            {submitted ? (
              <div className="p-gutter-md rounded-xl bg-surface-container-low border border-primary text-on-surface flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs font-headline text-[16px] font-semibold text-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>{t.messageDispatchedTitle}</span>
                </div>
                <p className="font-body text-[15px] leading-[22px] text-on-surface">
                  {t.messageDispatchedBody}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-gutter-md py-2 rounded bg-surface-container-lowest border border-outline-variant font-label text-[13px] font-medium text-on-surface hover:border-primary transition-colors cursor-pointer"
                  >
                    {t.sendAnotherBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                      {t.fullNameLabel}
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="px-3 py-2.5 rounded border border-outline-variant bg-surface text-on-surface font-body text-[15px] leading-[22px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                      {t.emailAddressLabel}
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="px-3 py-2.5 rounded border border-outline-variant bg-surface text-on-surface font-body text-[15px] leading-[22px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                    {t.subjectLabel}
                  </span>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.subjectPlaceholder}
                    className="px-3 py-2.5 rounded border border-outline-variant bg-surface text-on-surface font-body text-[15px] leading-[22px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                    {t.messageLabel}
                  </span>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.messagePlaceholder}
                    className="px-3 py-2.5 rounded border border-outline-variant bg-surface text-on-surface font-body text-[15px] leading-[22px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <div className="flex items-center justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      send
                    </span>
                    <span>{t.sendMessageBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
