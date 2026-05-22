import { Section } from "./Section";
import { Check } from "lucide-react";

export function Result() {
  return (
    <Section
      id="resultado"
      eyebrow="Resultado"
      title={<>Clareza não é motivação.<br /><span className="text-gradient-primary">É direção com plano de ação.</span></>}
    >
      <div className="mt-12 grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div className="space-y-6">
          <p className="text-lg text-muted-foreground">
            Cada sessão vira um diagnóstico claro e um próximo passo objetivo.
            Sem teoria, sem abstração — em menos tempo do que você gasta rolando o feed.
          </p>
          <div className="space-y-3">
            {["Diagnóstico claro", "Direção objetiva", "Plano de ação simples"].map((t) => (
              <div key={t} className="flex items-center gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 ring-1 ring-primary/30">
                  <Check className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="text-foreground">{t}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass relative rounded-2xl p-7 shadow-[0_30px_80px_-30px_oklch(0_0_0_/_0.6)]">
          <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/20 via-transparent to-transparent opacity-60" aria-hidden="true" />
          <div className="relative space-y-5">
            <Row label="Situação" value="Indecisão" />
            <div className="h-px bg-white/5" />
            <Row label="Diagnóstico" value="Excesso de opções" />
            <div className="h-px bg-white/5" />
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Plano</div>
              <ul className="mt-3 space-y-2 text-sm">
                <li className="flex gap-2"><span className="text-primary">→</span> Eliminar distrações</li>
                <li className="flex gap-2"><span className="text-primary">→</span> Focar em uma direção</li>
                <li className="flex gap-2"><span className="text-primary">→</span> Agir em 7 dias</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      <span className="font-display text-lg font-medium text-foreground">{value}</span>
    </div>
  );
}