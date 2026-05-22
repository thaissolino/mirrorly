import {
  Zap,
  Flame,
  VolumeX,
  Repeat,
  ClipboardCheck,
  Eye,
  Lock,
  Compass,
  type LucideIcon,
} from "lucide-react";

export type ProfileLabel =
  | "Motor Acelerado"
  | "Vulcão Interno"
  | "Voz que Cala"
  | "Pensador em Loop"
  | "Preparador Eterno"
  | "Espelho Externo"
  | "Potencial Represado"
  | "Arquiteto do Controle";

export type ProfileEntry = {
  label: ProfileLabel;
  icon: LucideIcon;
  /** Tailwind text color token for the icon — uses semantic palette */
  accent: string;
  /** Curta — 1 frase para tooltip */
  mini: string;
  padrao: string;
  comportamento: string;
  risco: string;
  potencial: string;
};

export const PROFILE_CATALOG: ProfileEntry[] = [
  {
    label: "Motor Acelerado",
    icon: Zap,
    accent: "text-primary",
    mini: "Você tende a agir rápido, produzir constantemente e seguir em movimento — mas pode transformar performance em fuga emocional.",
    padrao: "Transforma movimento em identidade.",
    comportamento: "Executa rápido, produz muito e evita desacelerar.",
    risco: "Usar performance como fuga emocional.",
    potencial: "Canalizar intensidade com consciência.",
  },
  {
    label: "Vulcão Interno",
    icon: Flame,
    accent: "text-orange-300",
    mini: "Sente tudo em alta intensidade. Por fora, contido; por dentro, fervendo — a emoção acumulada vira ruptura.",
    padrao: "Acumula emoção até romper.",
    comportamento: "Engole reações, mas explode quando o limite estoura.",
    risco: "Confundir silêncio com equilíbrio.",
    potencial: "Transformar intensidade em força criativa.",
  },
  {
    label: "Voz que Cala",
    icon: VolumeX,
    accent: "text-sky-300",
    mini: "Cala a própria voz para manter o ambiente em paz — e perde, aos poucos, o contato com o que realmente sente.",
    padrao: "Silencia o próprio desejo para preservar o outro.",
    comportamento: "Concorda, recua e evita conflito mesmo discordando por dentro.",
    risco: "Desaparecer para si mesmo em nome da harmonia.",
    potencial: "Resgatar autoria sem perder a sensibilidade.",
  },
  {
    label: "Pensador em Loop",
    icon: Repeat,
    accent: "text-violet-300",
    mini: "Analisa, revisa e antecipa cenários infinitamente — o pensamento vira labirinto antes da ação acontecer.",
    padrao: "Substitui ação por análise.",
    comportamento: "Revisita decisões, simula riscos e adia escolhas.",
    risco: "Confundir reflexão com travamento.",
    potencial: "Transformar lucidez em movimento decisivo.",
  },
  {
    label: "Preparador Eterno",
    icon: ClipboardCheck,
    accent: "text-emerald-300",
    mini: "Sempre se preparando, nunca pronto. Estuda, organiza e ajusta — mas o lançamento real raramente chega.",
    padrao: "Confunde preparação com proteção.",
    comportamento: "Planeja em excesso para postergar a exposição.",
    risco: "Usar a preparação como esconderijo.",
    potencial: "Lançar antes de se sentir 100%.",
  },
  {
    label: "Espelho Externo",
    icon: Eye,
    accent: "text-pink-300",
    mini: "Mede o próprio valor pelo olhar dos outros. A identidade flutua conforme a aprovação recebida.",
    padrao: "Constrói identidade a partir da validação alheia.",
    comportamento: "Ajusta comportamento, opinião e estética para agradar.",
    risco: "Perder o eixo interno em busca de pertencimento.",
    potencial: "Reconstruir referência a partir de dentro.",
  },
  {
    label: "Potencial Represado",
    icon: Lock,
    accent: "text-amber-300",
    mini: "Sabe que tem mais a oferecer — mas algo invisível segura a expansão. Vive aquém do próprio tamanho.",
    padrao: "Contém aquilo que mais pulsa.",
    comportamento: "Diminui ambição, esconde talento e adia o salto.",
    risco: "Naturalizar o tamanho menor como zona segura.",
    potencial: "Liberar a versão verdadeira sem pedir licença.",
  },
  {
    label: "Arquiteto do Controle",
    icon: Compass,
    accent: "text-cyan-300",
    mini: "Estrutura tudo para que nada saia do esperado. O controle vira refúgio contra a vulnerabilidade.",
    padrao: "Substitui entrega por estrutura.",
    comportamento: "Antecipa variáveis, assume frentes e evita depender.",
    risco: "Confundir controle com segurança emocional.",
    potencial: "Liderar a partir da presença, não do medo.",
  },
];

export function getProfileEntry(label: string | null | undefined): ProfileEntry | null {
  if (!label) return null;
  return PROFILE_CATALOG.find((p) => p.label === label) ?? null;
}