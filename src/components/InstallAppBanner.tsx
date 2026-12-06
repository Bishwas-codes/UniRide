import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallAppBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsStandalone(standalone);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone || dismissed) return null;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isMacSafari = /macintosh/.test(ua) && /safari/.test(ua) && !/chrome|crios|edg/.test(ua);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      setShowGuide(!showGuide);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors"
        title="Install UniRide Web App on your phone or desktop"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  return (
    <div className="bg-emerald-950/90 border border-emerald-500/30 text-white rounded-2xl p-3 text-xs space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4 text-emerald-300" />
          </div>
          <div>
            <div className="font-bold text-white">Install UniRide Web App</div>
            <div className="text-[11px] text-emerald-200">
              {deferredPrompt
                ? 'Tap Install for full-screen mobile/desktop app mode'
                : 'Add to your home screen or Dock for app mode'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleInstall}
            className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-[11px] flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            {deferredPrompt ? 'Install' : 'How to Install'}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="p-1 text-slate-400 hover:text-white"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showGuide && !deferredPrompt && (
        <div className="bg-slate-900/90 rounded-xl p-2.5 text-[11px] text-slate-200 border border-slate-700 space-y-1">
          {isIos ? (
            <p>
              <strong>iPhone / iPad Safari:</strong> Tap the <strong>Share</strong> icon (square with arrow) at the bottom, then tap <strong>Add to Home Screen</strong>.
            </p>
          ) : isMacSafari ? (
            <p>
              <strong>Mac Safari:</strong> Click <strong>File → Add to Dock…</strong> in the top menu bar (or Share → Add to Dock).
            </p>
          ) : (
            <p>
              <strong>Chrome / Android / Edge:</strong> Click the <strong>Install icon</strong> in the right side of the address bar, or open the browser menu (<strong>⋮</strong>) → <strong>Install UniRide</strong> / <strong>Add to Home screen</strong>.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
