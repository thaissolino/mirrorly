import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { PWAInstallPrompt } from "@/components/mirrorly/PWAInstallPrompt";
import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { I18nextProvider } from "react-i18next";
import { META_PIXEL_ID, META_PIXEL_SNIPPET, fbqPageView } from "@/lib/meta-pixel";
import i18n from "@/i18n/config";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "Mirrorly — Você já ouviu vários conselhos. Agora vai encarar verdades que evitou a vida inteira." },
      { name: "description", content: "O Mirrorly é uma plataforma além das IAs comuns, onde mentores especializados confrontam padrões, revelam bloqueios e ajudam você a enxergar com clareza o reflexo por trás das suas decisões." },
      { name: "author", content: "Mirrorly" },
      { name: "google-site-verification", content: "Ae0Sl24Zkcaiz3YKp55ygjkI4zUBGFdipQpappr9do4" },
        { property: "og:title", content: "Mirrorly — Você já ouviu vários conselhos. Agora vai encarar verdades que evitou a vida inteira." },
      { property: "og:description", content: "O Mirrorly é uma plataforma além das IAs comuns, onde mentores especializados confrontam padrões, revelam bloqueios e ajudam você a enxergar com clareza o reflexo por trás das suas decisões." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Mirrorly" },
      { property: "og:url", content: "https://mirrorly.com.br/" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:locale:alternate", content: "en_US" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Mirrorly" },
        { name: "twitter:title", content: "Mirrorly — Você já ouviu vários conselhos. Agora vai encarar verdades que evitou a vida inteira." },
      { name: "twitter:description", content: "O Mirrorly é uma plataforma além das IAs comuns, onde mentores especializados confrontam padrões, revelam bloqueios e ajudam você a enxergar com clareza o reflexo por trás das suas decisões." },
      { property: "og:image", content: "https://mirrorly.com.br/og-image.png" },
      { property: "og:image:width", content: "1080" },
      { property: "og:image:height", content: "1080" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:alt", content: "Mirrorly — Sistema de mentoria por IA" },
      { name: "twitter:image", content: "https://mirrorly.com.br/og-image.png" },
      { name: "twitter:image:alt", content: "Mirrorly — Sistema de mentoria por IA" },
      { name: "theme-color", content: "#0a0613" },
      { name: "background-color", content: "#0a0613" },
      { name: "color-scheme", content: "dark" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Mirrorly" },
      { name: "application-name", content: "Mirrorly" },
      { name: "format-detection", content: "telephone=no" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "icon",
        type: "image/png",
        href: "/favicon.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "/apple-touch-icon.png",
      },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/icon-512.png" },
      { rel: "alternate", hrefLang: "pt-BR", href: "https://mirrorly.com.br/" },
      { rel: "alternate", hrefLang: "en", href: "https://mirrorly.com.br/?lang=en" },
      { rel: "alternate", hrefLang: "x-default", href: "https://mirrorly.com.br/" },
    ],
    scripts: [
      {
        async: true,
        src: "https://www.googletagmanager.com/gtag/js?id=G-90LZS652JM",
      },
      {
        children:
          "window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'G-90LZS652JM');",
      },
      {
        children: META_PIXEL_SNIPPET,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {/* Meta Pixel — fallback para clientes sem JavaScript */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            alt=""
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  // Dispara PageView a cada mudança de rota (SPA navigation).
  // O snippet base já dispara o primeiro PageView no load inicial.
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    // Pula o primeiro disparo (já feito pelo snippet) usando ref de mount.
    fbqPageView();
  }, [pathname]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = "pt-BR";
    }
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      <>
        <Outlet />
        <Toaster theme="dark" position="top-center" richColors />
        <PWAInstallPrompt />
      </>
    </I18nextProvider>
  );
}
