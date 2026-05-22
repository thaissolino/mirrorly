import { Section } from "./Section";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";

export function MirrorComparison() {
  const { t } = useTranslation();
  const rows = getSafeTranslatedArray<{ before: string; after: string }>(t, "comparison.rows");
  return (
    <Section
      eyebrow={t("comparison.eyebrow")}
      centered
      title={
        <>
          {t("comparison.titlePart1")}
          <br />
          {t("comparison.titlePart2")} <span className="text-gradient-primary">{t("comparison.titleHighlight")}</span>
        </>
      }
    >
      <p className="mx-auto -mt-6 max-w-xl text-balance text-lg text-muted-foreground">{t("comparison.subtitle")}</p>
      <div className="mx-auto mt-14 max-w-4xl">
        <div className="glass relative overflow-hidden rounded-3xl shadow-[0_30px_80px_-30px_oklch(0_0_0_/_0.7)]">
          <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-primary/15 via-transparent to-transparent opacity-60" aria-hidden="true" />
          <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-white/5 px-5 py-4 sm:px-8 sm:py-5">
            <div className="text-left text-xs uppercase tracking-[0.22em] text-muted-foreground sm:text-sm">{t("comparison.yesterday")}</div>
            <div className="text-muted-foreground/40">/</div>
            <div className="text-right text-xs uppercase tracking-[0.22em] text-foreground sm:text-sm">{t("comparison.today")}</div>
          </div>
          <div className="relative">
            {rows.map((r, i) => (
              <div key={r.before} className={"grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-5 sm:px-8 sm:py-6 " + (i !== rows.length - 1 ? "border-b border-white/5" : "")}>
                <div className="text-left text-sm leading-snug text-muted-foreground line-through decoration-white/15 sm:text-base">{r.before}</div>
                <ArrowRight className="h-4 w-4 text-primary/70" aria-hidden="true" />
                <div className="text-right text-sm font-medium leading-snug text-foreground sm:text-base">{r.after}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
