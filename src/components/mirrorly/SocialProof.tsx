import { Section } from "./Section";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import rafaelImg from "@/assets/testimonial-rafael.jpg";
import marianaImg from "@/assets/testimonial-mariana.jpg";
import lucasImg from "@/assets/testimonial-lucas.jpg";
import camilaImg from "@/assets/testimonial-camila.jpg";
import thiagoImg from "@/assets/testimonial-thiago.jpg";
import beatrizImg from "@/assets/testimonial-beatriz.jpg";
import { useTranslation } from "react-i18next";
import { getSafeTranslatedArray } from "@/lib/mirrorly-i18n";

const META: { photo?: string; initials: string; name: string; age: number | null }[] = [
  { photo: rafaelImg, initials: "RA", name: "Rafael", age: 27 },
  { photo: marianaImg, initials: "MA", name: "Mariana", age: 29 },
  { photo: lucasImg, initials: "LU", name: "Lucas", age: 31 },
  { photo: camilaImg, initials: "CA", name: "Camila", age: 26 },
  { photo: thiagoImg, initials: "TH", name: "Thiago", age: 32 },
  { photo: beatrizImg, initials: "BE", name: "Beatriz", age: 24 },
];

export function SocialProof() {
  const { t } = useTranslation();
  const items = getSafeTranslatedArray<{ quote: string; story: string }>(t, "social.items");
  return (
    <Section
      id="prova-social"
      eyebrow={t("social.eyebrow")}
      title={<>{t("social.titlePart1")} <span className="text-gradient-primary">{t("social.titleHighlight")}</span></>}
      centered
    >
      <div className="mt-4">
        <div className="flex flex-col gap-4 md:grid md:grid-cols-3 md:gap-6">
          {META.map((m, i) => {
            const it = items[i] ?? { quote: "", story: "" };
            return (
              <article key={i} className="glass group relative flex flex-col gap-4 rounded-2xl p-5 text-left shadow-[0_20px_60px_-30px_oklch(0_0_0_/_0.7)] transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:border-primary/30 sm:gap-5 sm:p-6">
                <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/20 via-transparent to-transparent opacity-50" aria-hidden="true" />
                <div className="relative flex items-center gap-4">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/30 sm:h-14 sm:w-14">
                    {m.photo ? (
                      <AvatarImage src={m.photo} alt={m.name} loading="lazy" width={512} height={512} />
                    ) : null}
                    <AvatarFallback className="bg-primary/10 text-sm font-medium text-primary">{m.initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-display text-base font-medium text-foreground">{m.name}</div>
                    <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {m.age == null ? "[IDADE] anos" : t("social.yearsOld", { n: m.age })}
                    </div>
                  </div>
                </div>
                <blockquote className="relative font-display text-base font-medium leading-snug text-foreground sm:text-lg">
                  <span className="absolute -left-2 -top-3 text-3xl leading-none text-primary/40" aria-hidden="true">"</span>
                  {it.quote || "[DEPOIMENTO SERÁ INSERIDO AQUI]"}
                </blockquote>
                {it.story ? (
                  <p className="relative text-sm leading-relaxed text-muted-foreground">{it.story}</p>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
