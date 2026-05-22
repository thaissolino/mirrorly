import { CtaButton } from "./CtaButton";
import { openMirrorlySession } from "./MirrorlySession";
import { useTranslation } from "react-i18next";

export function FinalCta() {
  const { t } = useTranslation();
  return (
    <section id="cta-final" className="relative overflow-hidden px-6 py-32">
      <div className="absolute left-1/2 top-1/2 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50"
        style={{ background: "radial-gradient(circle, oklch(0.55 0.22 270 / 0.4), transparent 60%)", filter: "blur(80px)" }}
        aria-hidden="true" />
      <div className="relative mx-auto max-w-3xl text-center">
        <h2 className="text-balance text-[2.25rem] font-semibold leading-[1.08] tracking-tight sm:text-6xl md:text-7xl">
          {t("finalCta.titlePart1")}
          <br />
          <span className="text-gradient-primary">{t("finalCta.titleHighlight")}</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">{t("finalCta.subtitle")}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <CtaButton onClick={openMirrorlySession} size="lg" showArrow>{t("finalCta.ctaPrimary")}</CtaButton>
        </div>
      </div>
    </section>
  );
}
