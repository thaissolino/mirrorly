import { ArrowRight, Check, Crown, Building2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Section } from "./Section";
import { goToApp } from "@/lib/mirrorly-access";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";
import { openPremiumWaitlist } from "./PremiumWaitlistDialog";
import { cn } from "@/lib/utils";

type BillingCycle = "monthly" | "yearly";

export function Pricing() {
  const { t } = useTranslation();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("yearly");
  const freeFeatures = getSafeTranslatedArray<string>(t, "pricing.freeFeatures");
  const premiumFeatures = getSafeTranslatedArray<string>(t, "pricing.premiumFeatures");

  return (
    <Section
      id="planos"
      eyebrow={t("pricing.eyebrow")}
      centered
      title={<>{t("pricing.title")}</>}
    >
      <p className="mx-auto -mt-4 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
        {t("pricing.subtitle")}
      </p>

      <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Free card */}
        <div className="relative flex flex-col rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-left backdrop-blur-xl">
          <div className="mb-1 text-xs uppercase tracking-[0.22em] text-muted-foreground">
            {t("pricing.freeLabel")}
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <div className="font-display text-4xl font-semibold tracking-tight">
              {t("pricing.freePrice")}
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t("pricing.freeDesc")}</p>
          <div className="mt-7 h-px w-full bg-white/10" />
          <ul className="mt-6 space-y-3 text-sm text-foreground/85">
            {freeFeatures.map((f) => (
              <li key={f} className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.78_0.2_150)]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <button
              type="button"
              onClick={() => void goToApp()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-sm text-foreground/85 transition hover:border-white/20 hover:text-foreground"
            >
              {t("pricing.freeCta")}
            </button>
          </div>
        </div>

        {/* Premium card */}
        <div
          className={cn(
            "relative flex flex-col overflow-hidden rounded-3xl p-[1.5px] transition-shadow duration-500",
            billingCycle === "yearly"
              ? "shadow-[0_40px_120px_-30px_oklch(0.65_0.23_300_/_0.65)]"
              : "shadow-[0_40px_120px_-30px_oklch(0.65_0.23_300_/_0.55)]"
          )}
        >
          <div
            className="absolute inset-0 rounded-3xl"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.2 150) 0%, oklch(0.55 0.22 280) 50%, oklch(0.68 0.24 310) 100%)",
            }}
            aria-hidden="true"
          />
          <div className="relative flex flex-col rounded-[calc(1.5rem-1.5px)] bg-[oklch(0.13_0.012_270)]/95 p-8 text-left backdrop-blur-xl">
            <div className="absolute right-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-white/90 backdrop-blur">
              <Crown className="h-3 w-3" /> {t("pricing.badge")}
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

            <div className="mb-1 text-xs uppercase tracking-[0.22em] text-[oklch(0.85_0.15_150)]">
              {t("pricing.premiumLabel")}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <div className="font-display text-4xl font-semibold tracking-tight text-white">
                {billingCycle === "yearly" ? "R$ 29,90" : t("pricing.premiumPrice")}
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
              {premiumFeatures.map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.78_0.2_150)]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <button
                type="button"
                onClick={openPremiumWaitlist}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white shadow-[0_10px_40px_-10px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.02] hover:brightness-110"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))",
                }}
              >
                {t("pricing.premiumCta")}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Business card */}
        <div className="relative flex flex-col rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-left backdrop-blur-xl">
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
            <Link
              to="/empresas"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm text-foreground/90 transition hover:border-white/30 hover:text-foreground"
            >
              Conheça o plano Business
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">A partir de 5 colaboradores</p>
          </div>
        </div>
      </div>
    </Section>
  );
}