import { CtaButton } from "./CtaButton";
import { openMirrorlySession } from "./MirrorlySession";
import { AnimatedAppMockup } from "./AnimatedAppMockup";
import { goToApp } from "@/lib/mirrorly-access";
import { useTranslation, Trans } from "react-i18next";
import avatarProof1 from "@/assets/avatar-proof-1.jpg";
import avatarProof2 from "@/assets/avatar-proof-2.jpg";
import avatarProof3 from "@/assets/avatar-proof-3.jpg";

export function Hero() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden pt-36 pb-24 sm:pt-44 sm:pb-32">
      <div className="absolute inset-0 grid-bg" aria-hidden="true" />
      <div
        className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full opacity-60 animate-pulse-glow"
        style={{ background: "radial-gradient(circle, oklch(0.55 0.2 270 / 0.35), transparent 60%)", filter: "blur(60px)" }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <div className="animate-fade-up inline-flex max-w-[94vw] items-center gap-2.5 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-2.5 py-1 pr-3.5 text-[11px] text-muted-foreground shadow-[0_0_24px_-8px_oklch(0.72_0.18_265/0.35)] backdrop-blur-md sm:gap-3 sm:px-3 sm:py-1.5 sm:pr-4 sm:text-sm">
          <div className="flex -space-x-1.5 sm:-space-x-2">
            {[avatarProof1, avatarProof2, avatarProof3].map((src, i) => (
              <img key={i} src={src} alt="" width={24} height={24} loading="lazy" className="h-6 w-6 rounded-full border-2 border-background object-cover sm:h-7 sm:w-7" />
            ))}
          </div>
          <span className="font-medium text-foreground/90">{t("hero.badge")}</span>
        </div>
        <h1 className="animate-fade-up mt-8 text-balance text-[2rem] font-semibold leading-[1.07] tracking-tight sm:text-5xl md:text-6xl lg:text-[5rem]" style={{ animationDelay: "0.1s" }}>
          <span className="text-gradient">{t("hero.titlePart1")}</span>
          <br />
          <span className="text-gradient-primary">{t("hero.titlePart2")}&nbsp;</span>
        </h1>
        <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-balance text-base text-muted-foreground sm:mt-8 sm:text-xl" style={{ animationDelay: "0.2s" }}>
          <Trans i18nKey="hero.subtitle" components={{ strong: <span className="text-foreground/90" /> }} />
        </p>
        <div className="animate-fade-up mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: "0.3s" }}>
          <CtaButton onClick={openMirrorlySession} size="lg" showArrow>{t("hero.ctaPrimary")}</CtaButton>
          <CtaButton onClick={goToApp} size="lg" variant="premium" showArrow>{t("nav.acessarApp")}</CtaButton>
        </div>
        <p className="animate-fade-up mt-5 text-xs uppercase tracking-[0.22em] text-muted-foreground" style={{ animationDelay: "0.35s" }}>
          {t("hero.tagline")}
        </p>
        <div className="animate-fade-up relative mx-auto mt-20 max-w-4xl" style={{ animationDelay: "0.45s" }}>
          <AnimatedAppMockup />
        </div>
      </div>
    </section>
  );
}
