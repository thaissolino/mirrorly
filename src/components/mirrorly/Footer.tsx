import { Logo } from "./Logo";
import { Mail, Instagram, Facebook } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";

const XIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M18.244 2H21.5l-7.5 8.57L23 22h-6.83l-5.347-6.99L4.7 22H1.44l8.02-9.165L1 2h6.99l4.84 6.4L18.244 2Zm-1.197 18h1.89L7.05 4H5.05l12 16Z"/>
  </svg>
);

const LinkedInIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.268 2.37 4.268 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM6.814 20.452H3.857V9h2.957v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const SOCIALS: { label: string; href: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  {
    label: "Instagram",
    href: "http://instagram.com/mirrorlyhq",
    icon: Instagram,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/mirrorlyhq",
    icon: Facebook,
  },
  {
    label: "X",
    href: "https://x.com/mirrorlyhq",
    icon: XIcon,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/getmirrorly",
    icon: LinkedInIcon,
  },
];

export function Footer() {
  const { t } = useTranslation();
  const usefulLinks: { label: string; href?: string; hash?: string }[] = [
    { label: t("footer.links.premium"), href: "/", hash: "planos" },
    { label: t("footer.links.privacy"), href: "/privacidade" },
    { label: t("footer.links.terms"), href: "/termos" },
    { label: t("footer.links.help"), href: "/ajuda" },
    { label: t("footer.links.blog"), href: "/blog" },
  ];
  const audience = getSafeTranslatedArray<string>(t, "footer.audience");
  return (
    <footer className="border-t border-white/5 px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t("footer.tagline")}
            </p>

            <a
              href="mailto:contato@mirrorly.com.br"
              className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
            >
              <Mail className="h-4 w-4 text-primary/80 transition group-hover:text-primary" />
              contato@mirrorly.com.br
            </a>

            <div className="mt-1 flex items-center gap-2">
              {SOCIALS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-foreground/70 transition hover:scale-105 hover:border-primary/40 hover:bg-primary/10 hover:text-foreground"
                >
                  <Icon className="h-4 w-4 transition group-hover:text-primary" />
                </a>
              ))}
            </div>
          </div>

          {/* Úteis */}
          <div>
            <h3 className="mb-5 text-xs font-medium uppercase tracking-[0.22em] text-foreground/80">
              {t("footer.useful")}
            </h3>
            <ul className="space-y-3">
              {usefulLinks.map(({ label, href, hash }) => (
                <li key={label}>
                  {hash ? (
                    <Link
                      to={href!}
                      hash={hash}
                      hashScrollIntoView={{ behavior: "smooth", block: "start" }}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {label}
                    </Link>
                  ) : (
                    <a
                      href={href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

           {/* Para quem */}
           <div>
             <h3 className="mb-5 text-xs font-medium uppercase tracking-[0.22em] text-foreground/80">
               {t("footer.audienceTitle")}
             </h3>
            <ul className="space-y-3">
              {audience.map((item) => (
                <li
                  key={item}
                  className="text-sm leading-relaxed text-muted-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/5 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            {t("footer.copy", { year: new Date().getFullYear() })}
          </p>
          <div className="flex items-center gap-3">
            <p className="text-xs text-muted-foreground">{t("footer.motto")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}