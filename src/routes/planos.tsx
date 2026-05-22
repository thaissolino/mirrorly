import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Nav } from "@/components/mirrorly/Nav";
import { Footer } from "@/components/mirrorly/Footer";
import { MentorsGrid } from "@/components/mirrorly/MentorsGrid";
import { goToApp } from "@/lib/mirrorly-access";
import { Crown, ArrowRight, Check, X as XIcon, Infinity as InfinityIcon, Lock, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PremiumWaitlistDialog,
  openPremiumWaitlist,
} from "@/components/mirrorly/PremiumWaitlistDialog";

type BillingCycle = "monthly" | "yearly";

export const Route = createFileRoute("/planos")({
  head: () => ({
    meta: [
      { title: "Premium — Mirrorly" },
      { name: "description", content: "Desbloqueie o Mirrorly Premium: 12 mentores, respostas ilimitadas, relatório mensal e insight diário personalizado." },
      { property: "og:title", content: "Premium — Mirrorly" },
      { property: "og:description", content: "Desbloqueie a versão completa do seu reflexo." },
    ],
  }),
  component: PremiumPage,
});

function PremiumPage() {
  const { t } = useTranslation();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("yearly");
  const FREE_FEATURES = t("planos.freeFeatures", { returnObjects: true }) as string[];
  const FREE_MISSING = t("planos.freeMissing", { returnObjects: true }) as string[];
  const PREMIUM_FEATURES = t("planos.premiumFeatures", { returnObjects: true }) as string[];

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-32 top-[8%] h-[560px] w-[560px] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, oklch(0.72 0.2 150 / 0.25), transparent 70%)" }} />
        <div className="absolute -right-40 top-[40%] h-[680px] w-[680px] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, oklch(0.65 0.23 300 / 0.28), transparent 70%)" }} />
      </div>

      <Nav />

      <section className="relative px-6 pt-36 pb-20 sm:pt-44 sm:pb-28">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[oklch(0.78_0.2_150)]/30 bg-[oklch(0.78_0.2_150)]/[0.08] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[oklch(0.85_0.18_150)] backdrop-blur">
            <Crown className="h-3.5 w-3.5" />{t("planos.heroBadge")}
          </div>
          <h1 className="text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-[64px]">
            {t("planos.heroTitle1")}
            <br />
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, oklch(0.78 0.2 150), oklch(0.7 0.22 290), oklch(0.72 0.24 310))" }}>
              {t("planos.heroTitle2")}
            </span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t("planos.heroSubtitle")}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button type="button" onClick={openPremiumWaitlist} className="group inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium text-white shadow-[0_20px_60px_-15px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.03] hover:brightness-110"
              style={{ backgroundImage: "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))" }}>
              {t("planos.ctaWantPremium")}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button type="button" onClick={() => void goToApp()} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-8 py-3.5 text-sm text-foreground/80 transition hover:border-white/30 hover:text-foreground">
              {t("planos.ctaContinueFree")}
            </button>
          </div>
        </div>
      </section>

      <section className="relative px-6 pb-20">
        <div className="mx-auto max-w-3xl">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center backdrop-blur-xl sm:p-12">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.04] text-[oklch(0.78_0.2_150)] ring-1 ring-white/10">
              <InfinityIcon className="h-5 w-5" />
            </div>
            <p className="text-balance font-display text-2xl font-medium leading-snug tracking-tight text-foreground sm:text-3xl">
              {t("planos.valueTitle1")}
              <br />
              <span className="text-muted-foreground">{t("planos.valueTitle2")}</span>
            </p>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">{t("planos.valueSubtitle")}</p>
          </div>
        </div>
      </section>

      <section className="relative px-6 pb-24">
        <div className="mx-auto mb-20 max-w-5xl">
          <div className="mb-10 text-center">
            <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{t("planos.mentorsEyebrow")}</div>
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {t("planos.mentorsTitle1")} <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, oklch(0.78 0.2 150), oklch(0.7 0.22 290))" }}>{t("planos.mentorsTitle2")}</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">{t("planos.mentorsSubtitle")}</p>
          </div>
          <MentorsGrid />
        </div>

        <div className="mx-auto max-w-5xl">
          <div id="comparativo" className="mb-10 scroll-mt-24 text-center">
            <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{t("planos.compareEyebrow")}</div>
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t("planos.compareTitle")}</h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="relative flex flex-col rounded-3xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur-xl">
              <div className="mb-1 text-xs uppercase tracking-[0.22em] text-muted-foreground">{t("planos.freeLabel")}</div>
              <div className="mt-2 flex items-baseline gap-2">
                <div className="font-display text-4xl font-semibold tracking-tight">{t("planos.freePrice")}</div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{t("planos.freeSubtitle")}</p>
              <div className="mt-7 h-px w-full bg-white/10" />
              <ul className="mt-6 space-y-3 text-sm text-foreground/85">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.78_0.2_150)]" /><span>{f}</span></li>
                ))}
                {FREE_MISSING.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-foreground/45"><XIcon className="mt-0.5 h-4 w-4 shrink-0 text-foreground/30" /><span className="line-through decoration-white/10">{f}</span></li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <button type="button" onClick={() => void goToApp()} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-sm text-foreground/85 transition hover:border-white/20 hover:text-foreground">
                  <Lock className="h-3.5 w-3.5" /> {t("planos.ctaContinueFree")}
                </button>
              </div>
            </div>

            <div className={cn(
              "relative flex flex-col overflow-hidden rounded-3xl p-[1.5px] transition-shadow duration-500",
              billingCycle === "yearly"
                ? "shadow-[0_40px_120px_-30px_oklch(0.65_0.23_300_/_0.65)]"
                : "shadow-[0_40px_120px_-30px_oklch(0.65_0.23_300_/_0.55)]"
            )}>
              <div className="absolute inset-0 rounded-3xl" style={{ background: "linear-gradient(135deg, oklch(0.72 0.2 150) 0%, oklch(0.55 0.22 280) 50%, oklch(0.68 0.24 310) 100%)" }} aria-hidden="true" />
              <div className="relative flex flex-col rounded-[calc(1.5rem-1.5px)] bg-[oklch(0.13_0.012_270)]/95 p-8 backdrop-blur-xl">
                <div className="absolute right-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-white/90 backdrop-blur">
                  <Crown className="h-3 w-3" /> {t("planos.recommended")}
                </div>

                {/* Billing toggle */}
                <div className="mb-5 inline-flex w-fit rounded-full border border-white/10 bg-white/[0.04] p-[3px] backdrop-blur">
                  <button
                    type="button"
                    onClick={() => setBillingCycle("monthly")}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-wide transition-all duration-300",
                      billingCycle === "monthly"
                        ? "bg-white/15 text-white shadow-sm"
                        : "text-white/50 hover:text-white/80"
                    )}
                  >
                    Mensal
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle("yearly")}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-wide transition-all duration-300",
                      billingCycle === "yearly"
                        ? "bg-white/15 text-white shadow-sm"
                        : "text-white/50 hover:text-white/80"
                    )}
                  >
                    Anual
                  </button>
                </div>

                <div className="mb-1 text-xs uppercase tracking-[0.22em] text-[oklch(0.85_0.15_150)]">{t("planos.premiumLabel")}</div>
                <div className="mt-2 flex items-baseline gap-2">
                  <div className="font-display text-4xl font-semibold tracking-tight text-white">
                    {billingCycle === "yearly" ? "R$ 29,90" : t("planos.premiumPrice")}
                  </div>
                  <div className="text-sm text-white/70">/mês</div>
                </div>
                <p className="mt-2 text-sm text-white/70">
                  {billingCycle === "yearly"
                    ? "Cobrança anual de R$ 358,80"
                    : "Cobrança recorrente mensal. Cancele quando quiser."}
                </p>

                {billingCycle === "yearly" && (
                  <div className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-[oklch(0.78_0.2_150)]/30 bg-[oklch(0.78_0.2_150)]/[0.10] px-2.5 py-1 text-[10px] font-medium tracking-wide text-[oklch(0.85_0.18_150)] backdrop-blur">
                    Economize R$ 60 por ano
                  </div>
                )}

                <div className="mt-7 h-px w-full bg-white/10" />
                <ul className="mt-6 space-y-3 text-sm text-white/90">
                  {PREMIUM_FEATURES.map((f) => (
                    <li key={f} className="flex items-start gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.78_0.2_150)]" /><span>{f}</span></li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <button type="button" onClick={openPremiumWaitlist} className="group inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white shadow-[0_10px_40px_-10px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.02] hover:brightness-110"
                    style={{ backgroundImage: "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))" }}>
                    {t("planos.ctaWantPremium")}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Business card */}
            <div className="relative flex flex-col rounded-3xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur-xl">
              <div className="absolute right-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-[oklch(0.65_0.23_300)]/30 bg-[oklch(0.65_0.23_300)]/[0.12] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[oklch(0.88_0.16_300)] backdrop-blur">
                <Building2 className="h-3 w-3" /> Para Empresas
              </div>
              <div className="mb-1 text-xs uppercase tracking-[0.22em] text-muted-foreground">Business</div>
              <div className="mt-2 flex items-baseline gap-2">
                <div className="font-display text-4xl font-semibold tracking-tight">A partir de R$ 29,90</div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">/colaborador/mês</p>
              <div className="mt-7 h-px w-full bg-white/10" />
              <ul className="mt-6 space-y-3 text-sm text-foreground/85">
                {["Tudo do Premium", "Painel do gestor", "Relatório de equipe em PDF", "Nota fiscal PJ", "Suporte prioritário"].map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.78_0.2_150)]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <Link to="/empresas" className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm text-foreground/90 transition hover:border-white/30 hover:text-foreground">
                  Conheça o plano Business
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <p className="mt-2 text-center text-[11px] text-muted-foreground">A partir de 5 colaboradores</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-6 pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-balance font-display text-xl font-medium tracking-tight text-foreground/85 sm:text-2xl">{t("planos.closingTitle")}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{t("planos.closingSubtitle")}</p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button type="button" onClick={openPremiumWaitlist} className="group inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium text-white shadow-[0_20px_60px_-15px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.03] hover:brightness-110"
              style={{ backgroundImage: "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))" }}>
              {t("planos.ctaWantPremium")}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </section>

      <Footer />
      <PremiumWaitlistDialog origem="planos-modal" />
    </main>
  );
}
