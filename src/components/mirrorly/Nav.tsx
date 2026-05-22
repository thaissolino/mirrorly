import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Logo } from "./Logo";
import { CtaButton } from "./CtaButton";
import { goToApp } from "@/lib/mirrorly-access";

type NavItem =
  | { kind: "hash"; label: string; hash: string }
  | { kind: "route"; label: string; to: string }
  | { kind: "action"; label: string; onClick: () => void };

export function Nav() {
  const { t, i18n } = useTranslation();
  void i18n.language;
  const [open, setOpen] = useState(false);

  const NAV_LINKS: NavItem[] = [
    { kind: "hash", label: t("nav.como"), hash: "como" },
    { kind: "hash", label: t("nav.depoimentos"), hash: "prova-social" },
    { kind: "hash", label: t("nav.premium"), hash: "planos" },
    { kind: "route", label: "Para Empresas", to: "/empresas" },
  ];

  // Lock scroll while mobile menu is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto mt-4 max-w-6xl px-4">
          <div className="flex items-center justify-between gap-3 rounded-full border border-white/10 bg-background px-4 py-2.5 shadow-[0_8px_30px_-12px_oklch(0_0_0_/_0.6)] backdrop-blur-xl sm:px-6">
            <Logo />

            <nav className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
              {NAV_LINKS.map((l) =>
                l.kind === "hash" ? (
                  <Link
                    key={l.label}
                    to="/"
                    hash={l.hash}
                    hashScrollIntoView={{ behavior: "smooth", block: "start" }}
                    className="whitespace-nowrap transition hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                ) : l.kind === "route" ? (
                  <Link key={l.label} to={l.to} className="whitespace-nowrap transition hover:text-foreground">
                    {l.label}
                  </Link>
                ) : (
                  <button
                    key={l.label}
                    type="button"
                    onClick={l.onClick}
                    className="whitespace-nowrap transition hover:text-foreground"
                  >
                    {l.label}
                  </button>
                ),
              )}
            </nav>

            <div className="flex items-center gap-2">
              <CtaButton
                onClick={goToApp}
                size="sm"
                variant="premium"
                className="hidden sm:inline-flex"
              >
                {t("nav.acessarApp")}
              </CtaButton>
              <button
                type="button"
                onClick={() => setOpen((s) => !s)}
                aria-label={open ? t("nav.fecharMenu") : t("nav.abrirMenu")}
                aria-expanded={open}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-foreground transition hover:border-white/25 lg:hidden"
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={
          "fixed inset-0 z-40 transition lg:hidden " +
          (open ? "pointer-events-auto" : "pointer-events-none")
        }
        aria-hidden={!open}
      >
        <div
          onClick={close}
          className={
            "absolute inset-0 bg-background/70 backdrop-blur-sm transition-opacity " +
            (open ? "opacity-100" : "opacity-0")
          }
        />
        <div
          className={
            "absolute inset-x-3 top-20 origin-top rounded-3xl border border-white/10 bg-[oklch(0.13_0.012_270)]/95 p-4 shadow-[0_30px_80px_-20px_oklch(0_0_0_/_0.7)] backdrop-blur-xl transition-all " +
            (open ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0")
          }
        >
          <nav className="flex flex-col">
            {NAV_LINKS.map((l) =>
              l.kind === "hash" ? (
                <Link
                  key={l.label}
                  to="/"
                  hash={l.hash}
                  hashScrollIntoView={{ behavior: "smooth", block: "start" }}
                  onClick={close}
                  className="rounded-xl px-4 py-3 text-base text-foreground/85 transition hover:bg-white/5 hover:text-foreground"
                >
                  {l.label}
                </Link>
              ) : l.kind === "route" ? (
                <Link key={l.label} to={l.to} onClick={close} className="rounded-xl px-4 py-3 text-base text-foreground/85 transition hover:bg-white/5 hover:text-foreground">
                  {l.label}
                </Link>
              ) : (
                <button
                  key={l.label}
                  type="button"
                  onClick={() => { close(); l.onClick(); }}
                  className="rounded-xl px-4 py-3 text-left text-base text-foreground/85 transition hover:bg-white/5 hover:text-foreground"
                >
                  {l.label}
                </button>
              ),
            )}
          </nav>
          <div className="mt-3 border-t border-white/5 pt-3">
            <CtaButton
              onClick={() => {
                close();
                void goToApp();
              }}
              size="md"
              variant="premium"
              className="w-full"
              showArrow
            >
              {t("nav.acessarApp")}
            </CtaButton>
          </div>
        </div>
      </div>
    </>
  );
}