import { Compass, BrainCircuit, HeartHandshake, Shield, Rocket, Crown, Sparkles, Swords, TrendingUp, Cross, Crosshair, HandCoins } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

type Mentor = { icon: LucideIcon; key: string };

const MENTORS: Mentor[] = [
  { icon: TrendingUp, key: "Finanças e Investimentos" },
  { icon: Crosshair, key: "Foco e Disciplina" },
  { icon: Compass, key: "Clareza e Direção" },
  { icon: BrainCircuit, key: "Autossabotagem" },
  { icon: HeartHandshake, key: "Vida Social" },
  { icon: Shield, key: "Ansiedade e Controle Mental" },
  { icon: Rocket, key: "Carreira e Negócios" },
  { icon: Crown, key: "Gestão e Liderança" },
  { icon: Sparkles, key: "Mentalidade e Crescimento" },
  { icon: HandCoins, key: "Inteligência Emocional" },
  { icon: Swords, key: "Fé, Propósito e Direção Espiritual" },
  { icon: Cross, key: "Empreendedorismo Cristão" },
];

export function MentorsGrid() {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {MENTORS.map(({ icon: Icon, key }) => (
        <div key={key} className="glass group relative flex items-center gap-3 rounded-xl p-4 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-primary/30 hover:bg-white/[0.04]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/30">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <span className="text-sm font-medium text-foreground">{t(`mentors.${key}`, key)}</span>
        </div>
      ))}
    </div>
  );
}
