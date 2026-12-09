interface FloatingBackToTopProps {
  visible: boolean;
  label: string;
}

export function FloatingBackToTop({ visible, label }: FloatingBackToTopProps) {
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label={label}
      title={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-6 end-6 z-40 inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-on-primary shadow-lg border border-primary-container/30 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-[opacity,transform,background-color] duration-200 cursor-pointer ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
        arrow_upward
      </span>
    </button>
  );
}
