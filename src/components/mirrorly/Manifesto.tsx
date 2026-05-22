import { useTranslation } from "react-i18next";

export function Manifesto() {
  const { t } = useTranslation();
  return (
    <section id="manifesto" className="relative overflow-hidden px-6 py-32 sm:py-40">
      <div className="absolute left-1/2 top-1/2 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50"
        style={{ background: "radial-gradient(circle, oklch(0.55 0.22 270 / 0.35), transparent 65%)", filter: "blur(80px)" }}
        aria-hidden="true" />
      <div className="absolute inset-0 grid-bg opacity-40" aria-hidden="true" />
      <div className="relative mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.28em] text-muted-foreground">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-primary" />
          {t("manifesto.eyebrow")}
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-primary" />
        </div>
        <h2 className="text-balance text-center font-display text-4xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-6xl md:text-7xl">
          {t("manifesto.titlePart1")}
          <br />
          <span className="text-gradient-primary">{t("manifesto.titlePart2")}</span>
        </h2>
        <div className="mx-auto mt-12 max-w-2xl space-y-6 text-center text-lg leading-relaxed text-foreground/85 sm:text-xl">
          <p>
            O Mirrorly não foi criado para te <span className="text-muted-foreground">confortar</span>.
            Foi criado para te <span className="text-gradient-primary font-medium">confrontar</span>.
          </p>
          <p className="text-foreground/75">
            Para revelar padrões que você ignora. Para trazer à luz decisões que você evita.
            Para mostrar o reflexo que você não quer ver.
          </p>
          <p className="font-display text-2xl font-medium text-foreground sm:text-3xl">
            Aqui, você não foge. Você encara.
          </p>
        </div>
      </div>
    </section>
  );
}
