import { Section } from "./Section";
import { Eye, Swords, Compass } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";

export function Product() {
  const { t } = useTranslation();
  const items = getSafeTranslatedArray<{ t: string; d: string }>(t, "product.items");
  const icons = [Eye, Swords, Compass];
  return (
    <Section
      id="produto"
      eyebrow={t("product.eyebrow")}
      centered
      title={<>{t("product.titlePart1")}<br /><span className="text-gradient-primary">{t("product.titlePart2")}</span></>}
    >
      <p className="mx-auto max-w-2xl text-balance text-lg text-muted-foreground">{t("product.subtitle")}</p>
      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {items.map((it, i) => {
          const Icon = icons[i] ?? Eye;
          return (
            <div key={it.t} className="glass rounded-2xl p-6 text-left">
              <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold">{it.t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{it.d}</p>
            </div>
          );
        })}
      </div>
      <p className="mx-auto mt-12 max-w-2xl text-balance text-base text-foreground/85 sm:text-lg">
        IAs comuns respondem o que você quer ouvir. O Mirrorly{" "}
        <span className="text-gradient-primary font-medium">confronta o que você precisa enxergar.</span>
      </p>
    </Section>
  );
}
