import { useEffect, useState } from "react";
import { X, Download, Share } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const STORAGE_KEY = "mirrorly:pwa-install-dismissed";

export function PWAInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Don't show inside iframes (Lovable preview) or if already installed
    try {
      if (window.self !== window.top) return;
    } catch {
      return;
    }
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      // @ts-expect-error iOS
      window.navigator.standalone === true;
    if (standalone) return;

    const dismissedAt = Number(localStorage.getItem(STORAGE_KEY) || 0);
    if (dismissedAt && Date.now() - dismissedAt < 1000 * 60 * 60 * 24 * 7) return;

    const ua = window.navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(ua) && !(/CriOS|FxiOS/.test(ua));

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setTimeout(() => setVisible(true), 1500);
    };
    window.addEventListener("beforeinstallprompt", onBIP);

    if (isIOS) {
      setIosHint(true);
      setTimeout(() => setVisible(true), 2500);
    }

    return () => window.removeEventListener("beforeinstallprompt", onBIP);
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      /* noop */
    }
  };

  const install = async () => {
    if (!deferred) return;
    try {
      await deferred.prompt();
      await deferred.userChoice;
    } catch {
      /* noop */
    }
    dismiss();
  };

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-3 pb-[max(env(safe-area-inset-bottom),12px)]">
      <div className="pointer-events-auto relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[oklch(0.13_0.012_270)]/95 p-4 shadow-[0_30px_80px_-20px_oklch(0_0_0_/_0.7)] backdrop-blur-xl">
        <div
          className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/25 via-transparent to-transparent opacity-70"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar"
          className="absolute right-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-foreground/60 transition hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="relative flex items-start gap-3 pr-8">
          <img
            src="/icon-192.png"
            alt="Mirrorly"
            className="h-12 w-12 shrink-0 rounded-xl ring-1 ring-white/10"
          />
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">
              Instale o Mirrorly
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Tenha seu espelho estratégico sempre com você — acesso direto, sem navegador.
            </p>
            {iosHint && !deferred ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-foreground/80">
                Toque em <Share className="h-3.5 w-3.5" /> e depois em
                <span className="font-medium">"Adicionar à Tela de Início"</span>.
              </p>
            ) : (
              <button
                type="button"
                onClick={install}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-[oklch(0.78_0.2_290)] px-4 py-2 text-xs font-medium text-primary-foreground shadow-[0_10px_30px_-10px_oklch(0.72_0.18_265_/_0.6)] transition hover:scale-[1.02]"
              >
                <Download className="h-3.5 w-3.5" />
                Instalar app
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
