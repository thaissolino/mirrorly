import { Section } from "./Section";
import { useTranslation } from "react-i18next";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";

export function ForWho() {
  const { t } = useTranslation();
  const list = getSafeTranslatedArray<string>(t, "forWho.items");
  return (
    <Section
      id="para-quem"
      eyebrow={t("forWho.eyebrow")}
      centered
      title={<>{t("forWho.titlePart1")} <span className="text-gradient-primary">{t("forWho.titleHighlight")}</span> {t("forWho.titlePart2")}</>}
    >
      <div className="mx-auto mt-12 grid max-w-3xl gap-3 sm:grid-cols-2">
        {list.map((it) => (
          <div key={it} className="glass rounded-xl px-5 py-4 text-left text-sm text-foreground">{it}</div>
        ))}
      </div>
    </Section>
  );
}
