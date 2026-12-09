import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// Register PWA service worker lazily well after load so startup boot & navigation are never delayed
if (typeof window !== 'undefined') {
  const scheduleSW = () => {
    window.setTimeout(() => {
      registerSW({
        immediate: false,
        onNeedReload() {
          // Allow natural update on next navigation without jarring mid-session reload
        },
      });
    }, 3000);
  };
  if (document.readyState === 'complete') {
    scheduleSW();
  } else {
    window.addEventListener('load', scheduleSW, { once: true });
  }
}
