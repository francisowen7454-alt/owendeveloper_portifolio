import { useState } from 'react';
import { type LanguageCode } from '../data/translationTypes';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: LanguageCode;
  variant?: 'default' | 'intro';
}

const INSTALL_COPY: Record<
  LanguageCode,
  {
    buttonLabel: string;
    modalTitle: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    androidTitle: string;
    androidDesc: string;
    pcTitle: string;
    pcDesc: string;
    closeBtn: string;
  }
> = {
  en: {
    buttonLabel: 'Install App',
    modalTitle: 'Install on Phone & PC',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. Tap the Share button in Safari toolbar.',
    iosStep2: '2. Scroll down and tap Add to Home Screen.',
    androidTitle: 'Android (Chrome / Edge)',
    androidDesc: 'Tap browser menu (⋮) and select Install App or Add to Home screen.',
    pcTitle: 'Windows / Mac PC (Chrome / Edge)',
    pcDesc: 'Click the Install icon in the address bar or open browser menu → Save and share → Install.',
    closeBtn: 'Close',
  },
  sw: {
    buttonLabel: 'Pakua App',
    modalTitle: 'Pakua Kwenye Simu na Kompyuta (PC)',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. Bonyeza kitufe cha Share chini au juu kwenye Safari.',
    iosStep2: '2. Shuka chini kisha bonyeza Add to Home Screen.',
    androidTitle: 'Simu ya Android (Chrome / Edge)',
    androidDesc: 'Bonyeza alama ya nukta tatu (⋮) kisha chagua Install App au Add to Home screen.',
    pcTitle: 'Kompyuta / PC (Chrome / Edge)',
    pcDesc: 'Bonyeza alama ya Install kwenye upau wa anwani juu au menyu → Install OwenStudio.',
    closeBtn: 'Funga',
  },
  fr: {
    buttonLabel: 'Installer',
    modalTitle: 'Installer sur Téléphone & PC',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. Touchez le bouton Partager dans Safari.',
    iosStep2: '2. Sélectionnez Sur l’écran d’accueil.',
    androidTitle: 'Android (Chrome / Edge)',
    androidDesc: 'Ouvrez le menu (⋮) puis appuyez sur Installer l’application.',
    pcTitle: 'PC Windows / Mac (Chrome / Edge)',
    pcDesc: 'Cliquez sur l’icône Installer dans la barre d’adresse ou dans le menu du navigateur.',
    closeBtn: 'Fermer',
  },
  es: {
    buttonLabel: 'Instalar App',
    modalTitle: 'Instalar en Móvil y PC',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. Toca el botón Compartir en Safari.',
    iosStep2: '2. Desliza y toca Añadir a pantalla de inicio.',
    androidTitle: 'Android (Chrome / Edge)',
    androidDesc: 'Abre el menú (⋮) y elige Instalar aplicación.',
    pcTitle: 'PC Windows / Mac (Chrome / Edge)',
    pcDesc: 'Haz clic en el icono Instalar en la barra de direcciones o en el menú del navegador.',
    closeBtn: 'Cerrar',
  },
  ar: {
    buttonLabel: 'تثبيت التطبيق',
    modalTitle: 'التثبيت على الجوال والكمبيوتر',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. اضغط على زر المشاركة في Safari.',
    iosStep2: '2. اختر إضافة إلى الشاشة الرئيسية.',
    androidTitle: 'Android (Chrome / Edge)',
    androidDesc: 'اضغط على القائمة (⋮) ثم اختر تثبيت التطبيق.',
    pcTitle: 'الكمبيوتر PC (Chrome / Edge)',
    pcDesc: 'اضغط على أيقونة التثبيت في شريط العنوان أو قائمة المتصفح.',
    closeBtn: 'إغلاق',
  },
  zh: {
    buttonLabel: '安装应用',
    modalTitle: '安装到手机与电脑 (PC)',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. 点击 Safari 底部或顶部的分享按钮。',
    iosStep2: '2. 向下滑动并点击“添加到主屏幕”。',
    androidTitle: 'Android 手机 (Chrome / Edge)',
    androidDesc: '点击浏览器菜单 (⋮)，选择“安装应用”或“添加到主屏幕”。',
    pcTitle: 'Windows / Mac 电脑',
    pcDesc: '点击浏览器地址栏右侧的安装图标，或打开菜单选择“安装 OwenStudio”。',
    closeBtn: '关闭',
  },
  pt: {
    buttonLabel: 'Instalar App',
    modalTitle: 'Instalar no Celular e PC',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. Toque no botão Compartilhar no Safari.',
    iosStep2: '2. Toque em Adicionar à Tela de Início.',
    androidTitle: 'Android (Chrome / Edge)',
    androidDesc: 'Abra o menu (⋮) e selecione Instalar aplicativo.',
    pcTitle: 'PC Windows / Mac (Chrome / Edge)',
    pcDesc: 'Clique no ícone Instalar na barra de endereços ou no menu do navegador.',
    closeBtn: 'Fechar',
  },
  de: {
    buttonLabel: 'App installieren',
    modalTitle: 'Auf Handy & PC installieren',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. Tippen Sie in Safari auf Teilen.',
    iosStep2: '2. Wählen Sie Zum Home-Bildschirm.',
    androidTitle: 'Android (Chrome / Edge)',
    androidDesc: 'Öffnen Sie das Menü (⋮) und wählen Sie App installieren.',
    pcTitle: 'Windows / Mac PC (Chrome / Edge)',
    pcDesc: 'Klicken Sie auf das Installieren-Symbol in der Adressleiste.',
    closeBtn: 'Schließen',
  },
  ja: {
    buttonLabel: 'アプリ導入',
    modalTitle: 'スマホ・PCにインストール',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. Safariの共有ボタンをタップします。',
    iosStep2: '2. 「ホーム画面に追加」を選択します。',
    androidTitle: 'Android (Chrome / Edge)',
    androidDesc: 'メニュー(⋮)から「アプリをインストール」をタップします。',
    pcTitle: 'Windows / Mac PC (Chrome / Edge)',
    pcDesc: 'アドレスバーのインストールアイコンまたはメニューから追加できます。',
    closeBtn: '閉じる',
  },
  hi: {
    buttonLabel: 'ऐप इंस्टॉल करें',
    modalTitle: 'फ़ोन और PC पर इंस्टॉल करें',
    iosTitle: 'iPhone / iPad (Safari)',
    iosStep1: '1. Safari में शेयर बटन दबाएँ।',
    iosStep2: '2. Add to Home Screen चुनें।',
    androidTitle: 'Android (Chrome / Edge)',
    androidDesc: 'ब्राउज़र मेनू (⋮) खोलें और Install App चुनें।',
    pcTitle: 'Windows / Mac PC (Chrome / Edge)',
    pcDesc: 'एड्रेस बार में इंस्टॉल आइकन पर क्लिक करें।',
    closeBtn: 'बंद करें',
  },
};

export function PWAInstallButton({ lang, variant = 'default' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const copy = INSTALL_COPY[lang] ?? INSTALL_COPY.en;

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) setShowGuideModal(true);
      return;
    }
    setShowGuideModal(true);
  };

  const buttonClasses =
    variant === 'intro'
      ? 'inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded bg-white/15 text-white border border-white/20 hover:border-[#C3C0FF] font-label text-[12px] leading-[16px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-[12px] leading-[16px] font-medium hover:border-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={copy.modalTitle}
        className={buttonClasses}
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          install_desktop
        </span>
        <span className="hidden sm:inline">{copy.buttonLabel}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-[70] bg-scrim/60 flex items-end sm:items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuideModal(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md text-on-surface">
            <div className="flex items-center justify-between gap-2">
              <h3
                id="pwa-install-guide-title"
                className="font-headline text-[18px] leading-[24px] font-semibold text-on-surface"
              >
                {copy.modalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label={copy.closeBtn}
                className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm text-[13px] leading-[20px] text-on-surface-variant">
              {isIOS ? (
                <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant">
                  <div className="font-headline font-semibold text-on-surface mb-1">
                    {copy.iosTitle}
                  </div>
                  <p>{copy.iosStep1}</p>
                  <p>{copy.iosStep2}</p>
                </div>
              ) : (
                <>
                  <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant">
                    <div className="font-headline font-semibold text-on-surface mb-1 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                        smartphone
                      </span>
                      <span>{copy.androidTitle}</span>
                    </div>
                    <p>{copy.androidDesc}</p>
                  </div>

                  <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant">
                    <div className="font-headline font-semibold text-on-surface mb-1 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                        computer
                      </span>
                      <span>{copy.pcTitle}</span>
                    </div>
                    <p>{copy.pcDesc}</p>
                  </div>

                  <div className="p-gutter-md rounded-xl bg-surface-container-low border border-outline-variant">
                    <div className="font-headline font-semibold text-on-surface mb-1 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                        phone_iphone
                      </span>
                      <span>{copy.iosTitle}</span>
                    </div>
                    <p>{copy.iosStep1}</p>
                    <p>{copy.iosStep2}</p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2.5 rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:bg-primary-container transition-colors cursor-pointer"
            >
              {copy.closeBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
