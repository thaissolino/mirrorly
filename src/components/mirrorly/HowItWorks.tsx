import { Section } from "./Section";
import { useTranslation } from "react-i18next";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";

export function HowItWorks() {
  const { t } = useTranslation();
  const steps = getSafeTranslatedArray<{ t: string; d: string }>(t, "how.steps");
  return (
    <Section
      id="como"
      eyebrow={t("how.eyebrow")}
      centered
      title={<>{t("how.titlePart1")} <span className="text-muted-foreground">{t("how.titlePart2")}</span></>}
    >
      <div className="relative mt-16">
        <div className="absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent md:block" aria-hidden="true" />
        <div className="grid gap-8 md:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.t} className="relative text-center">
              <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl" aria-hidden="true" />
                <div className="glass relative flex h-24 w-24 items-center justify-center rounded-full">
                  <span className="font-display text-2xl font-semibold text-gradient-primary">0{i + 1}</span>
                </div>
              </div>
              <h3 className="text-lg font-semibold">{s.t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
