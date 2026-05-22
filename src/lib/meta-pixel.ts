/**
 * Mirrorly — Meta Pixel helper.
 *
 * O script base é injetado via <script> no root (HeadContent) com o ID
 * 689076586374935. Estas funções são wrappers seguros para SSR e ambientes
 * sem `window.fbq` carregado (ex: bloqueadores de anúncio).
 */

export const META_PIXEL_ID = "689076586374935";

type FbqFn = ((...args: unknown[]) => void) & { queue?: unknown[] };

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

function getFbq(): FbqFn | null {
  if (typeof window === "undefined") return null;
  return window.fbq ?? null;
}

export function fbqTrack(event: string, params?: Record<string, unknown>): void {
  const fbq = getFbq();
  if (!fbq) return;
  try {
    if (params && Object.keys(params).length > 0) {
      fbq("track", event, params);
    } else {
      fbq("track", event);
    }
  } catch (err) {
    console.warn("[meta-pixel] track failed", event, err);
  }
}

export function fbqPageView(): void {
  fbqTrack("PageView");
}

export function fbqViewContent(params?: Record<string, unknown>): void {
  fbqTrack("ViewContent", params);
}

export function fbqLead(params?: Record<string, unknown>): void {
  fbqTrack("Lead", params);
}

export function fbqCompleteRegistration(
  params?: Record<string, unknown>,
): void {
  fbqTrack("CompleteRegistration", params);
}

/**
 * Snippet oficial do Meta Pixel (versão 2.0). Renderizado via
 * <script>{META_PIXEL_SNIPPET}</script> no root do app.
 */
export const META_PIXEL_SNIPPET = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`;