import { useEffect, useState, type FormEvent } from 'react';
import { type FullPortfolioCopy } from '../data/portfolioData';

interface ConsultationModalProps {
  t: FullPortfolioCopy;
  open: boolean;
  topic: string;
  onClose: () => void;
}

export function ConsultationModal({ t, open, topic, onClose }: ConsultationModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [slot, setSlot] = useState(t.slots[0]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSlot(t.slots[0]);
  }, [t.slots]);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, topic, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message = [
      'Hello Owen, I would like to book a consultation.',
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Preferred slot: ${slot}`,
      `Topic: ${topic || t.scheduleConsultation}`,
    ].join('\n');
    window.open(
      `https://wa.me/255759237454?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer',
    );
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-scrim/50 flex items-end sm:items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-2">
          <h3
            id="consult-modal-title"
            className="font-headline text-[20px] leading-[26px] font-semibold text-on-surface"
          >
            {t.consultModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <p className="font-mono text-[12px] leading-[16px] text-primary">
          {t.topicPrefix}: {topic || t.scheduleConsultation}
        </p>

        {submitted ? (
          <div className="flex flex-col gap-gutter-md">
            <div className="p-gutter-md rounded-xl bg-surface-container-low border border-primary text-on-surface font-body text-[14px] leading-[20px]">
              {t.consultConfirmedPrefix} <strong>{slot}</strong>. {t.consultConfirmedSuffix}{' '}
              <span className="font-mono">{email}</span>!
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:bg-primary-container transition-colors cursor-pointer"
            >
              {t.doneBtn}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                {t.yourNameLabel}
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
                {t.workEmailLabel}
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

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface">
                {t.preferredSlotLabel}
              </span>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="px-3 py-2.5 rounded border border-outline-variant bg-surface text-on-surface font-body text-[15px] leading-[22px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {t.slots.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              className="w-full py-3 rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:bg-primary-container transition-colors cursor-pointer"
            >
              {t.confirmCallBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface ResumeModalProps {
  t: FullPortfolioCopy;
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ t, open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-scrim/50 flex items-end sm:items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-surface-container-lowest border border-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-2">
          <h3
            id="resume-modal-title"
            className="font-headline text-[20px] leading-[26px] font-semibold text-on-surface"
          >
            {t.resumeModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-gutter-md text-[14px] leading-[20px] text-on-surface-variant">
          <div>
            <h4 className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface">
              {t.experienceHeading}
            </h4>
            <p className="mt-1">
              <strong className="text-on-surface">{t.exp1Role}</strong> · {t.exp1Org}
            </p>
            <p className="mt-1">
              <strong className="text-on-surface">{t.exp2Role}</strong> · {t.exp2Org}
            </p>
          </div>

          <div>
            <h4 className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface">
              {t.coreStackHeading}
            </h4>
            <p className="mt-1 font-mono text-[12px] leading-[18px] text-primary">
              Next.js 14 · TypeScript · React 18 · Visual AST · AI Prompt-to-Site · Multi-Tenant Edge · Tailwind CSS
            </p>
          </div>

          <div>
            <h4 className="font-headline text-[14px] leading-[20px] font-semibold text-on-surface">
              {t.directContactHeading}
            </h4>
            <p className="mt-1 font-mono text-[12px] leading-[18px] text-on-surface-variant">
              francisowen.7454@gmail.com · +255759237454 ·{' '}
              <a
                href="https://github.com/francisowen7454-alt"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                github.com/francisowen7454-alt
              </a>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:bg-primary-container transition-colors cursor-pointer"
        >
          {t.doneReadingBtn}
        </button>
      </div>
    </div>
  );
}
