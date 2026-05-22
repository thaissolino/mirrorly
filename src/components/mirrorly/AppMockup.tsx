import {
  DollarSign,
  Crosshair,
  Compass,
  Puzzle,
  HeartHandshake,
  Shield,
  Briefcase,
  Crown,
  Cross,
  Brain,
  Lightbulb,
  BookOpen,
  Sparkles,
  HelpCircle,
  ArrowRight,
  Check,
  History,
  BarChart3,
  FileBarChart,
  User,
  Info,
  Lock,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import mockupAvatar from "@/assets/mockup-avatar.jpg";

/**
 * Mockup premium fiel do app Mirrorly em produção (rota /app).
 * Reproduz com alta fidelidade:
 *  - Header sticky (Logo + Histórico/Evolução/Relatório + Avatar)
  *  - Bloco de consciência (NOME · PREMIUM · STAGE BADGE, nível 62/100,
 *    barra premium com shimmer, chips de Perfil + Mentor ativo)
 *  - Card de ecossistema de mentores
 *  - Halo orbital com 12 mentores premium ao redor do avatar (mentor
 *    primário com glow + ring), labels acima/abaixo
 *  - Insight psicológico tipográfico ("Insight baseado em você")
 *  - Sessão de espelho (chat) com bolha de pergunta, verdade desbloqueada,
 *    camada revelada e composer real
 *  - CTA premium "Ative agora todos os seus mentores"
 *
 * Layout:
 *  - Desktop (sm+): laptop frame mostrando colunas lado a lado
 *    (consciência + halo / chat + cta) — vista panorâmica do produto.
 *  - Mobile: apenas o phone vertical com o stack real do app.
 */

type Mentor = { icon: LucideIcon; label: string; short: string };

// Ordem do app real (src/routes/app.tsx). Mentor primário = índice 9 (Mentalidade).
const MENTORS: Mentor[] = [
  { icon: DollarSign, label: "Finanças e\nInvestimentos", short: "Finanças" },
  { icon: Crosshair, label: "Foco e\nDisciplina", short: "Foco" },
  { icon: Compass, label: "Clareza e\nDireção", short: "Clareza" },
  { icon: Puzzle, label: "Comportamento", short: "Comportamento" },
  { icon: HeartHandshake, label: "Vida Social", short: "Relações" },
  { icon: Shield, label: "Ansiedade", short: "Ansiedade" },
  { icon: Briefcase, label: "Carreira e\nNegócios", short: "Carreira" },
  { icon: Crown, label: "Gestão e\nLiderança", short: "Liderança" },
  { icon: Cross, label: "Fé e\nPropósito", short: "Fé" },
  { icon: Brain, label: "Mentalidade", short: "Mentalidade" },
  { icon: Lightbulb, label: "Inteligência\nEmocional", short: "I. Emocional" },
  { icon: BookOpen, label: "Empreend.\nCristão", short: "Empr. Cristão" },
];

const PRIMARY_INDEX = 9;

/* ---------- Subcomponentes reutilizados ---------- */

function ConsciousnessBlock({ scale = 1 }: { scale?: number }) {
  const px = (n: number) => `${n * scale}px`;
  return (
    <div>
      {/* NOME · PREMIUM · STAGE */}
      <div className="flex items-center justify-center gap-2 text-[9px] font-medium uppercase tracking-[0.24em] text-foreground/45">
        <span className="text-foreground/85">PIERRE</span>
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-300/10 px-1.5 py-[1px] text-[8px] font-semibold tracking-[0.16em] text-amber-200/90">
          <Crown className="h-2 w-2" />
          PREMIUM
        </span>
        <span className="h-1 w-1 rounded-full bg-primary/60" />
        <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/[0.08] px-1.5 py-[1px] text-[8px] font-semibold tracking-[0.18em] text-primary">
          <Sparkles className="h-2 w-2" />
          DESPERTANDO
        </span>
        <Info className="h-2 w-2 text-foreground/55" />
      </div>

      {/* Nível 62/100 + descrição */}
      <div className="mt-3 grid grid-cols-[auto_1fr] items-end gap-3">
        <div>
          <div className="flex items-baseline">
            <span
              className="font-display font-semibold leading-none tracking-tight text-gradient-primary tabular-nums"
              style={{ fontSize: px(44) }}
            >
              62
            </span>
            <span
              className="font-display font-semibold text-foreground/50 tabular-nums"
              style={{ fontSize: px(16) }}
            >
              /100
            </span>
          </div>
          <p className="mt-1 text-[9px] text-foreground/55">
            Você já encarou{" "}
            <span className="font-medium text-foreground/85 tabular-nums">142</span>{" "}
            verdades.
          </p>
        </div>
        <p className="self-end pb-1 text-[9px] italic leading-snug text-foreground/70">
          “Você começa a ver os padrões que antes te dominavam.”
        </p>
      </div>

      {/* Progress bar premium */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.04]">
        <div
          className="relative h-full rounded-full"
          style={{
            width: "62%",
            backgroundImage:
              "linear-gradient(90deg, oklch(0.72 0.18 265), oklch(0.75 0.2 280), oklch(0.7 0.22 300))",
            boxShadow:
              "0 0 14px 0 oklch(0.72 0.18 265 / 0.55), inset 0 1px 0 0 oklch(1 0 0 / 0.25)",
          }}
        >
          <span
            className="pointer-events-none absolute inset-0 rounded-full opacity-60"
            style={{
              background:
                "linear-gradient(90deg, transparent, oklch(1 0 0 / 0.25), transparent)",
            }}
          />
        </div>
      </div>

      {/* Chips */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[9px] text-foreground/55">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.025] px-2 py-[2px]">
          <span className="text-foreground/45">Perfil</span>
          <span className="font-medium text-foreground">Reflexivo</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/[0.07] px-2 py-[2px]">
          <Brain className="h-2.5 w-2.5 text-primary" />
          <span className="font-medium text-foreground">Mentalidade</span>
        </span>
      </div>
    </div>
  );
}

function MentorEcosystemCard() {
  return (
    <div className="group flex w-full items-center justify-between gap-2 overflow-hidden rounded-xl border border-white/[0.07] bg-gradient-to-r from-white/[0.04] via-white/[0.02] to-white/[0.04] px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/30 to-primary/10 text-primary ring-1 ring-primary/30">
          <Brain className="h-3 w-3" />
          <span className="absolute -inset-0.5 -z-10 rounded-xl bg-primary/20 blur-md opacity-60" />
        </span>
        <div className="min-w-0">
          <p className="text-[7px] font-semibold uppercase tracking-[0.22em] text-primary/80">
            Ecossistema de mentores
          </p>
          <p className="truncate font-display text-[11px] font-medium leading-tight text-foreground">
            Mentalidade
          </p>
          <p className="text-[8px] text-foreground/45">1 de 12 mentores ativos</p>
        </div>
      </div>
      <ArrowRight className="h-3 w-3 shrink-0 text-foreground/55" />
    </div>
  );
}

function MentorHalo({
  size,
  iconSize,
  primaryIconSize,
  showLabels = true,
}: {
  size: number;
  iconSize: number;
  primaryIconSize: number;
  showLabels?: boolean;
}) {
  const radius = 38; // % do container
  return (
    <div
      className="relative mx-auto flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <MentorHaloInner iconSize={iconSize} primaryIconSize={primaryIconSize} avatarSize={size * 0.36} showLabels={showLabels} radius={radius} />
    </div>
  );
}

function MentorHaloFill({
  iconSize,
  primaryIconSize,
  showLabels = true,
}: {
  iconSize: number;
  primaryIconSize: number;
  showLabels?: boolean;
}) {
  // Preenche o container quadrado do pai (avatar = 36% da altura).
  return (
    <div className="relative h-full w-full">
      <MentorHaloInner iconSize={iconSize} primaryIconSize={primaryIconSize} avatarPercent="36%" showLabels={showLabels} radius={38} />
    </div>
  );
}

function MentorHaloInner({
  iconSize,
  primaryIconSize,
  avatarSize,
  avatarPercent,
  showLabels = true,
  radius,
}: {
  iconSize: number;
  primaryIconSize: number;
  avatarSize?: number;
  avatarPercent?: string;
  showLabels?: boolean;
  radius: number;
}) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Aura pulsante */}
      <div
        className="absolute inset-[18%] rounded-full opacity-50 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, oklch(0.72 0.18 265 / 0.45), transparent 65%)",
        }}
        aria-hidden="true"
      />
      {/* anéis orbitais */}
      <div
        aria-hidden="true"
        className="absolute inset-[14%] rounded-full border border-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-[6%] rounded-full border border-white/[0.04]"
      />

      {/* Foto central */}
      <div
        className="relative z-10 overflow-hidden rounded-full border border-white/15 shadow-[0_18px_50px_-15px_oklch(0.72_0.18_265_/_0.55)]"
        style={
          avatarSize !== undefined
            ? { width: avatarSize, height: avatarSize }
            : { width: avatarPercent, height: avatarPercent }
        }
      >
        <img
          src={mockupAvatar}
          alt="Reflexo do usuário Mirrorly"
          loading="lazy"
          className="aspect-square h-full w-full object-cover object-center"
        />
      </div>

      {/* Mentores em órbita */}
      {MENTORS.map((m, i) => {
        const angle = (i / MENTORS.length) * 360 - 90;
        const Icon = m.icon;
        const isPrimary = i === PRIMARY_INDEX;
        const x = 50 + radius * Math.cos((angle * Math.PI) / 180);
        const y = 50 + radius * Math.sin((angle * Math.PI) / 180);
        const labelAbove = y < 50;
        return (
          <span
            key={m.label}
            className="absolute z-20 flex flex-col items-center"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            {showLabels && labelAbove && (
              <span
                className={
                  "mb-1 inline-block max-w-[70px] whitespace-pre-line text-center text-[8px] leading-[1.15] tracking-[-0.005em] " +
                  (isPrimary ? "font-medium text-primary" : "text-foreground/65")
                }
              >
                {m.label}
              </span>
            )}
            {isPrimary ? (
              <span
                className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[oklch(0.65_0.22_300)] text-white shadow-[0_8px_22px_-4px_oklch(0.72_0.18_265_/_0.85)] ring-2 ring-primary/50"
                style={{ width: primaryIconSize, height: primaryIconSize }}
              >
                <span
                  aria-hidden="true"
                  className="absolute -inset-1 -z-10 rounded-2xl bg-primary/50 blur-md"
                />
                <Icon style={{ width: primaryIconSize * 0.5, height: primaryIconSize * 0.5 }} />
              </span>
            ) : (
              <span
                className="relative flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-foreground/55 backdrop-blur"
                style={{ width: iconSize, height: iconSize }}
              >
                <Icon style={{ width: iconSize * 0.5, height: iconSize * 0.5 }} />
                <span
                  className="absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full border bg-[oklch(0.18_0.014_270)]"
                  style={{
                    width: iconSize * 0.32,
                    height: iconSize * 0.32,
                    borderColor: "oklch(0.10 0.012 270)",
                  }}
                >
                  <Lock style={{ width: iconSize * 0.18, height: iconSize * 0.18 }} className="text-foreground/55" />
                </span>
              </span>
            )}
            {showLabels && !labelAbove && (
              <span
                className={
                  "mt-1 inline-block max-w-[70px] whitespace-pre-line text-center text-[8px] leading-[1.15] tracking-[-0.005em] " +
                  (isPrimary ? "font-medium text-primary" : "text-foreground/65")
                }
              >
                {m.label}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function InsightBlock() {
  return (
    <div className="text-center">
      <p className="inline-flex items-center gap-1.5 text-[8px] font-medium uppercase tracking-[0.26em] text-primary/75">
        <span className="relative flex h-1 w-1">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/60" />
          <span className="relative h-1 w-1 rounded-full bg-primary" />
        </span>
        Insight baseado em você
      </p>
      <div className="mx-auto mt-2 h-px w-8 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <p className="mx-auto mt-2 max-w-[36ch] font-display text-[11px] font-light italic leading-[1.55] tracking-[-0.005em] text-foreground/90">
        Você não foge do confronto — você o adia. E cada adiamento é uma versão
        sua que continua esperando autorização para existir.
      </p>
    </div>
  );
}

function MirrorChat({ compact = false }: { compact?: boolean }) {
  const text = compact ? "text-[10px]" : "text-[11px]";
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[oklch(0.16_0.018_270)] via-[oklch(0.13_0.012_270)] to-[oklch(0.13_0.012_270)] p-3 shadow-[0_24px_60px_-30px_oklch(0.72_0.18_265_/_0.6)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 left-1/2 h-24 w-[120%] -translate-x-1/2 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 50% 100% at 50% 0%, oklch(0.72 0.18 265 / 0.25), transparent 70%)",
        }}
      />
      {/* Header */}
      <div className="relative flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-[8px] font-medium uppercase tracking-[0.22em] text-primary/90">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary/60" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
          Reflexo em tempo real
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/[0.08] px-1.5 py-[1px] text-[8px] font-medium text-foreground">
          <Brain className="h-2 w-2 text-primary" />
          Mentalidade
        </span>
      </div>

      {/* Bolhas */}
      <div className="relative mt-3 space-y-2">
        {/* Pergunta do mentor */}
        <div className="flex justify-start">
          <div className={`max-w-[88%] rounded-xl rounded-tl-sm border border-primary/25 bg-white/[0.03] px-2.5 py-2 leading-snug text-foreground ${text}`}>
            <div className="mb-0.5 inline-flex items-center gap-1 text-[7px] font-medium uppercase tracking-[0.2em] text-primary/80">
              <HelpCircle className="h-2 w-2" />
              Confronto ativo · Mentalidade
            </div>
            <div className="font-medium">
              O que você está adiando porque acredita que ainda não é a hora?
            </div>
          </div>
        </div>

        {/* Verdade do usuário */}
        <div className="flex justify-end">
          <div className={`max-w-[80%] rounded-xl rounded-tr-sm border border-primary/30 bg-primary/15 px-2.5 py-2 leading-snug text-foreground ${text}`}>
            <div className="mb-0.5 inline-flex items-center gap-1 text-[7px] font-medium uppercase tracking-[0.2em] text-primary/80">
              <Check className="h-2 w-2" />
              Verdade desbloqueada
            </div>
            <div>Decidir mudar de carreira. Tenho medo de perder o que construí.</div>
          </div>
        </div>

        {/* Camada revelada */}
        <div className="flex justify-start">
          <div className="max-w-[90%] rounded-xl rounded-tl-sm border border-primary/25 bg-gradient-to-br from-primary/[0.10] via-white/[0.02] to-white/[0.02] px-2.5 py-2 shadow-[0_8px_30px_-16px_oklch(0.72_0.18_265_/_0.6)]">
            <div className="inline-flex items-center gap-1 text-[7px] font-medium uppercase tracking-[0.2em] text-primary/90">
              <Sparkles className="h-2 w-2" />
              Camada revelada · Reflexo atualizado
            </div>
            <p className={`mt-1 italic leading-snug text-foreground/90 ${text}`}>
              Não é o medo de perder. É o medo de descobrir que você já podia
              ter ido — e escolheu ficar.
            </p>
          </div>
        </div>
      </div>

      {/* Composer */}
      <div className="relative mt-3 rounded-xl border border-white/[0.08] bg-[oklch(0.09_0.012_270)]/80 p-2">
        <div className={`text-foreground/35 ${text}`}>
          Continue o diálogo com seu reflexo…
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/[0.04] pt-2">
          <span className="text-[7px] text-foreground/35">
            Enter envia · Shift+Enter nova linha
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-[8px] font-semibold text-white shadow-[0_4px_14px_-4px_oklch(0.72_0.18_265_/_0.7)]"
            style={{
              backgroundImage:
                "linear-gradient(110deg, oklch(0.72 0.18 265) 0%, oklch(0.7 0.2 290) 100%)",
            }}
          >
            Responder
            <ArrowRight className="h-2 w-2" />
          </span>
        </div>
      </div>
    </div>
  );
}

function PremiumCta({ small = false }: { small?: boolean }) {
  return (
    <div className="text-center">
      <p className={`mb-1.5 text-foreground/50 ${small ? "text-[8px]" : "text-[9px]"}`}>
        Você está usando <span className="text-foreground/85">1 de 12</span> mentores.
      </p>
      <div
        className={`relative inline-flex w-full items-center justify-center overflow-hidden rounded-full font-semibold text-white shadow-[0_10px_24px_-8px_oklch(0.72_0.18_265_/_0.75)] ${
          small ? "px-3 py-2 text-[9px]" : "px-4 py-2.5 text-[10px]"
        }`}
        style={{
          backgroundImage:
            "linear-gradient(110deg, oklch(0.72 0.18 265) 0%, oklch(0.72 0.18 285) 35%, oklch(0.68 0.22 305) 65%, oklch(0.72 0.18 265) 100%)",
        }}
      >
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3 w-3" />
          Ative agora todos os seus mentores
        </span>
      </div>
      <p className={`mt-1 text-foreground/45 ${small ? "text-[7px]" : "text-[8px]"}`}>
        12 mentores · evolução completa
      </p>
    </div>
  );
}

/* ---------- Mockup principal ---------- */

export function AppMockup() {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* Glows ambientes */}
      <div
        className="absolute inset-x-10 -bottom-10 h-44 rounded-full bg-primary/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="absolute -top-10 left-1/2 h-64 w-[80%] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, oklch(0.72 0.18 265 / 0.35), transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* ============== PHONE ============== */}
      <div className="animate-float-slow relative mx-auto w-[78%] max-w-[300px] sm:max-w-[340px]">
        <div className="relative aspect-[9/19.5] overflow-hidden rounded-[2rem] border border-white/15 bg-[oklch(0.10_0.012_270)] p-1.5 shadow-[0_30px_80px_-20px_oklch(0_0_0_/_0.85)]">
          {/* notch */}
          <div className="absolute left-1/2 top-1.5 z-20 h-4 w-16 -translate-x-1/2 rounded-full bg-black/80" />
          {/* tela */}
          <div className="relative h-full w-full overflow-hidden rounded-[1.6rem] bg-[oklch(0.10_0.012_270)]">
            {/* status bar */}
            <div className="flex items-center justify-between px-3 pt-2 text-[8px] text-foreground/70">
              <span>9:41</span>
              <div className="flex gap-1">
                <div className="h-1.5 w-2 rounded-sm bg-foreground/40" />
                <div className="h-1.5 w-3 rounded-sm bg-foreground/40" />
              </div>
            </div>

            {/* HEADER mobile */}
            <div className="mt-2 flex items-center justify-between border-b border-white/5 px-3 pb-2">
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 rounded-sm bg-gradient-to-br from-primary to-primary/40" />
                <span className="font-display text-[10px] font-semibold tracking-tight">
                  Mirrorly
                </span>
              </div>
              <div className="flex items-center gap-1">
                {[History, BarChart3, FileBarChart].map((I, i) => (
                  <span
                    key={i}
                    className="flex h-4 w-4 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-foreground/65"
                  >
                    <I className="h-2 w-2" />
                  </span>
                ))}
                <span className="flex h-4 w-4 items-center justify-center overflow-hidden rounded-full border border-white/10">
                  <img src={mockupAvatar} alt="Avatar" loading="lazy" className="h-full w-full object-cover" />
                </span>
              </div>
            </div>

            {/* SCROLL stack — mesma ordem do app real */}
            <div className="flex h-[calc(100%-2.6rem)] flex-col gap-2.5 overflow-hidden p-3">
              <ConsciousnessBlock scale={0.85} />
              <MentorEcosystemCard />
              <div className="relative -mx-1 flex items-center justify-center overflow-hidden rounded-xl border border-white/[0.05] bg-[oklch(0.11_0.012_270)] py-1">
                <MentorHalo size={210} iconSize={16} primaryIconSize={20} showLabels={false} />
              </div>
              <MirrorChat compact />
              <PremiumCta small />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}