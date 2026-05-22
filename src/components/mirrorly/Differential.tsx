import { useTranslation } from "react-i18next";

export function Differential() {
  const { t } = useTranslation();
  return (
    <section className="relative px-6 py-32">
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">{t("differential.eyebrow")}</p>
        <h2 className="mt-6 text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-5xl md:text-6xl">
          {t("differential.titlePart1")} <span className="text-muted-foreground line-through decoration-primary/60 decoration-1">{t("differential.titleStrike")}</span> {t("differential.titlePart2")}
          <br />
          {t("differential.titlePart3")} <span className="text-gradient-primary">{t("differential.titleHighlight")}</span>
        </h2>
        <p className="mx-auto mt-8 max-w-xl text-lg text-muted-foreground">{t("differential.subtitle")}</p>
      </div>
    </section>
  );
}
