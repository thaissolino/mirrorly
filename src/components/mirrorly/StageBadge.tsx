import { cn } from "@/lib/utils";
import { getStage } from "@/lib/mirrorly-progress";

interface StageBadgeProps {
  level: number;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  className?: string;
}

/**
 * Badge premium do estágio de consciência.
 * Renderiza um símbolo com gradiente + glow característicos do estágio,
 * opcionalmente acompanhado do nome (ex: "RUPTURA").
 */
export function StageBadge({
  level,
  size = "md",
  showName = true,
  className,
}: StageBadgeProps) {
  const stage = getStage(level);

  const sizeMap = {
    sm: { dot: "h-4 w-4 text-[9px]", text: "text-[9px] tracking-[0.22em]" },
    md: { dot: "h-5 w-5 text-[11px]", text: "text-[10px] tracking-[0.24em]" },
    lg: { dot: "h-7 w-7 text-sm", text: "text-xs tracking-[0.26em]" },
  }[size];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-medium uppercase",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "relative inline-flex items-center justify-center rounded-full text-background",
          sizeMap.dot,
        )}
        style={{
          background: stage.gradient,
          boxShadow: stage.glow,
        }}
      >
        <span className="font-display leading-none drop-shadow-sm">
          {stage.symbol}
        </span>
        <span
          className="pointer-events-none absolute inset-0 rounded-full opacity-60 mix-blend-overlay"
          style={{
            background:
              "radial-gradient(circle at 30% 25%, oklch(1 0 0 / 0.55), transparent 60%)",
          }}
        />
      </span>
      {showName && (
        <span className={cn("text-foreground/80", sizeMap.text)}>
          {stage.name}
        </span>
      )}
    </span>
  );
}

/**
 * Card narrativo completo do estágio: badge + nome + descrição emocional.
 * Para usar em dashboards, drawers de evolução e relatórios.
 */
export function StageNarrativeCard({
  level,
  className,
}: {
  level: number;
  className?: string;
}) {
  const stage = getStage(level);
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/10 bg-[oklch(0.16_0.014_270)] p-5",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full opacity-40 blur-3xl"
        style={{ background: stage.gradient }}
      />
      <div className="relative flex items-center gap-3">
        <StageBadge level={level} size="lg" showName={false} />
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-foreground/55">
            Nível {level} · Estágio
          </p>
          <p className="font-display text-xl font-semibold tracking-tight text-foreground">
            {stage.name}
          </p>
        </div>
      </div>
      <p className="relative mt-4 text-sm italic leading-relaxed text-foreground/75">
        “{stage.description}”
      </p>
      <p className="relative mt-2 text-[11px] uppercase tracking-[0.18em] text-foreground/45">
        {stage.tagline}
      </p>
    </div>
  );
}