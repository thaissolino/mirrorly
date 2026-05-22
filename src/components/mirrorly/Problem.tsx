import { Section } from "./Section";
import { useTranslation } from "react-i18next";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";

export function Problem() {
  const { t } = useTranslation();
  const blocks = getSafeTranslatedArray<{ label: string; desc: string }>(t, "problem.items");
  return (
    <Section
      id="problema"
      eyebrow={t("problem.eyebrow")}
      title={
        <>
          {t("problem.titlePart1")} <span className="text-muted-foreground">{t("problem.titlePart2")}</span>
          <br />
          {t("problem.titlePart3")}{" "}
          <span className="text-gradient-primary">{t("problem.titlePart4")}</span>
        </>
      }
    >
      <div className="mt-16 grid gap-4 md:grid-cols-3">
        {blocks.map((b, i) => (
          <div key={b.label} className="glass group relative overflow-hidden rounded-2xl p-8 transition-all duration-500 hover:border-primary/30">
            <div className="mb-6 font-display text-5xl font-light text-muted-foreground/40">0{i + 1}</div>
            <div className="text-2xl font-semibold tracking-tight text-foreground">{b.label}</div>
            <p className="mt-2 text-sm text-muted-foreground">{b.desc}</p>
          </div>
        ))}
      </div>
      <p className="mt-16 text-center text-2xl font-medium text-muted-foreground sm:text-3xl">
        {t("problem.footer")} <span className="text-foreground">{t("problem.footerHighlight")}</span>
      </p>
    </Section>
  );
}
