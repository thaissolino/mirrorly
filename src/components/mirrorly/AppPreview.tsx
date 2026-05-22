import { Section } from "./Section";
import { useTranslation } from "react-i18next";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";

export function AppPreview() {
  const { t } = useTranslation();
  const questions = getSafeTranslatedArray<string>(t, "appPreview.questions");
  return (
    <Section
      eyebrow={t("appPreview.eyebrow")}
      centered
      title={<>{t("appPreview.titlePart1")} <span className="text-gradient-primary">{t("appPreview.titleHighlight")}</span> {t("appPreview.titlePart2")}</>}
    >
      <div className="mx-auto mt-12 max-w-3xl">
        <div className="glass overflow-hidden rounded-3xl">
          {questions.map((q, i) => (
            <div key={q} className="group flex items-center gap-5 border-b border-white/5 px-6 py-5 transition-colors last:border-b-0 hover:bg-white/[0.02]">
              <span className="font-display text-sm text-muted-foreground tabular-nums">0{i + 1}</span>
              <span className="flex-1 text-base text-foreground sm:text-lg">{q}</span>
              <span className="text-primary opacity-0 transition-opacity group-hover:opacity-100">→</span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
