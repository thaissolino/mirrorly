import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/mirrorly/PageShell";
import { CtaButton } from "@/components/mirrorly/CtaButton";
import { Brain, Coins, Compass, Sparkles } from "lucide-react";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog Mirrorly — Em construção" },
      { name: "description", content: "Em breve: conteúdos profundos sobre mentalidade, finanças, propósito e evolução." },
      { property: "og:title", content: "Blog Mirrorly — Em construção" },
      { property: "og:description", content: "Em breve: conteúdos profundos sobre mentalidade, finanças, propósito e evolução." },
    ],
  }),
  component: BlogPage,
});

const TOPICS = [
  { icon: Brain, title: "Mentalidade", text: "Padrões inconscientes que travam sua evolução." },
  { icon: Coins, title: "Finanças", text: "Decisões patrimoniais com clareza estratégica." },
  { icon: Compass, title: "Propósito", text: "Direção real para quem está perdido em ocupação." },
  { icon: Sparkles, title: "Evolução", text: "Hábitos, disciplina e construção de longo prazo." },
];

function BlogPage() {
  return (
    <PageShell
      eyebrow="Blog"
      title={<>Blog Mirrorly<br />em construção.</>}
      subtitle="Em breve: conteúdos profundos sobre mentalidade, finanças, propósito e evolução — sem motivação rasa."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TOPICS.map((t) => (
          <div
            key={t.title}
            className="glass rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:border-primary/30"
          >
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <t.icon className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">{t.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-center gap-4 text-center">
        <p className="text-sm text-muted-foreground">
          Quer ser avisado quando publicarmos os primeiros artigos?
        </p>
        <Link to="/planos">
          <CtaButton variant="premium" size="lg" showArrow>
            Entrar para a lista VIP
          </CtaButton>
        </Link>
      </div>
    </PageShell>
  );
}