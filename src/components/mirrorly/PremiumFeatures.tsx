import { Section } from "./Section";
import { MentorsGrid } from "./MentorsGrid";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

export function PremiumFeatures() {
  const { t } = useTranslation();
  return (
    <Section
      id="premium"
      eyebrow={t("premium.eyebrow")}
      title={<>{t("premium.titlePart1")} <span className="text-gradient-primary">{t("premium.titleHighlight")}</span></>}
      centered
    >
      <p className="mx-auto -mt-6 max-w-xl text-balance text-lg text-muted-foreground">{t("premium.subtitle")}</p>
      <div className="mt-14 text-left">
        <div className="mb-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs uppercase tracking-[0.22em] text-muted-foreground">{t("premium.mentorsLabel")}</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>
        <MentorsGrid />
      </div>
      <div className="mt-12 flex justify-center">
        <Link to="/planos" className="group inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-8 py-4 text-base font-medium text-background shadow-[0_10px_40px_-10px_oklch(0.72_0.18_265_/_0.5)] transition-all duration-300 hover:scale-[1.02] hover:bg-foreground/90 hover:shadow-[0_10px_60px_-5px_oklch(0.72_0.18_265_/_0.7)] active:scale-[0.98]">
          {t("premium.cta")}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </Section>
  );
}
