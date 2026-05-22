import { Lock, Sparkles, ArrowRight, Check, Crown, type LucideIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getMentorDisplayName, type MentorLabel } from "@/lib/mirrorly-mentor-storage";

export type DrawerMentor = {
  icon: LucideIcon;
  label: MentorLabel;
  short: string;
};

interface MentorsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mentors: DrawerMentor[];
  primaryMentor: MentorLabel;
  onLockedClick: (label: MentorLabel) => void;
  onUpgrade: () => void;
  /** Quando true, todos os mentores ficam destravados e clicáveis. */
  isPremium?: boolean;
  /** Trocar mentor ativo (premium). Persistência é controlada pelo pai. */
  onSwitchMentor?: (label: MentorLabel) => void;
}

export function MentorsDrawer({
  open,
  onOpenChange,
  mentors,
  primaryMentor,
  onLockedClick,
  onUpgrade,
  isPremium = false,
  onSwitchMentor,
}: MentorsDrawerProps) {
  const primary = mentors.find((m) => m.label === primaryMentor) ?? mentors[0];
  const PrimaryIcon = primary.icon;
  const lockedCount = isPremium ? 0 : mentors.length - 1;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-l border-white/10 bg-[oklch(0.11_0.012_270)] p-0 sm:max-w-md"
      >
        <div className="flex min-h-full flex-col">
          {/* Header */}
          <SheetHeader className="space-y-0 border-b border-white/5 bg-gradient-to-b from-primary/[0.08] to-transparent px-6 pb-6 pt-8 text-left">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-primary/80">
              Seus mentores
            </p>
            <SheetTitle className="mt-1 font-display text-2xl font-semibold text-foreground">
              Cada espelho confronta uma camada
            </SheetTitle>

            {/* Active mentor card */}
            <div className="mt-5 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-4">
              <div className="flex items-center gap-3">
                <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[oklch(0.65_0.22_300)] text-white shadow-[0_8px_24px_-6px_oklch(0.72_0.18_265_/_0.7)]">
                  <PrimaryIcon className="h-5 w-5" />
                  <span className="absolute -inset-1 -z-10 rounded-2xl bg-primary/30 blur-md" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-primary">
                    Mentor ativo
                  </p>
                  <p className="truncate font-display text-base font-medium text-foreground">
                    {getMentorDisplayName(primary.label)}
                  </p>
                </div>
                {isPremium ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-amber-300/50 bg-gradient-to-r from-amber-400/25 via-amber-300/20 to-amber-200/15 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-200 shadow-[0_0_18px_-4px_oklch(0.85_0.16_85_/_0.7)]"
                  >
                    <Crown className="h-2.5 w-2.5" /> Premium
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/15 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-primary">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inset-0 animate-ping rounded-full bg-primary/70" />
                      <span className="relative h-1.5 w-1.5 rounded-full bg-primary" />
                    </span>
                    Ativo
                  </span>
                )}
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-foreground/55">
              {isPremium
                ? "Você possui acesso aos 12 mentores ativos. Escolha qual área deseja desenvolver agora."
                : `${lockedCount} mentores aguardando para destravar novas camadas da sua evolução.`}
            </p>
          </SheetHeader>

          {/* Grid */}
          <div className="flex-1 px-6 py-6">
            <div className="grid grid-cols-2 gap-3">
              {mentors.map((m, i) => {
                const Icon = m.icon;
                const isPrimary = m.label === primaryMentor;
                const isUnlocked = isPremium || isPrimary;
                return (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => {
                      if (isPrimary) return;
                      if (isPremium && onSwitchMentor) {
                        onSwitchMentor(m.label);
                        return;
                      }
                      onLockedClick(m.label);
                    }}
                    className={
                      "group relative flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition duration-300 ease-out " +
                      (isPrimary
                        ? "border-primary/50 bg-gradient-to-br from-primary/[0.18] to-primary/[0.04] shadow-[0_10px_30px_-15px_oklch(0.72_0.18_265_/_0.8)] ring-1 ring-primary/30"
                        : isPremium
                          ? "border-amber-300/20 bg-white/[0.04] backdrop-blur-md hover:-translate-y-[2px] hover:border-amber-300/40 hover:bg-amber-300/[0.06]"
                          : "border-white/8 bg-white/[0.03] backdrop-blur-md hover:-translate-y-[2px] hover:border-white/20 hover:bg-white/[0.05]")
                    }
                    style={{
                      animation: open
                        ? `fade-up 0.4s ease-out ${i * 35}ms both`
                        : undefined,
                    }}
                  >
                    <div className="flex w-full items-start justify-between">
                      <span
                        className={
                          "relative flex h-11 w-11 items-center justify-center rounded-xl transition " +
                          (isPrimary
                            ? "bg-gradient-to-br from-primary to-[oklch(0.65_0.22_300)] text-white shadow-[0_8px_20px_-6px_oklch(0.72_0.18_265_/_0.7)]"
                            : isPremium
                              ? "bg-amber-300/[0.10] text-amber-100/80 group-hover:text-amber-100"
                              : "bg-white/[0.04] text-foreground/45 group-hover:text-foreground/70")
                        }
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      {isPrimary ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/20 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-primary">
                          <Check className="h-2.5 w-2.5" /> Ativo
                        </span>
                      ) : isPremium ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-300/[0.10] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-amber-200">
                          <Crown className="h-2.5 w-2.5" /> Trocar
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
                          <Lock className="h-2.5 w-2.5" /> Premium
                        </span>
                      )}
                    </div>
                    <div className="space-y-0.5">
                      <p
                        className={
                          "font-display text-[13px] font-medium leading-[1.2] line-clamp-2 " +
                          (isUnlocked ? "text-foreground" : "text-foreground/75")
                        }
                      >
                        {getMentorDisplayName(m.label)}
                      </p>
                      <p className="text-[10px] leading-tight text-foreground/45">
                        {isPrimary
                          ? "Seu reflexo principal"
                          : isPremium
                            ? "Toque para ativar agora"
                            : "Toque para destravar"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer CTA */}
          {!isPremium && (
          <div className="sticky bottom-0 border-t border-white/5 bg-[oklch(0.11_0.012_270)]/95 px-6 py-5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onUpgrade();
              }}
              className="premium-cta group relative inline-flex w-full items-center justify-center overflow-hidden rounded-full px-6 py-3.5 text-sm font-semibold text-white transition-transform duration-300 hover:scale-[1.01] active:scale-[0.99]"
              style={{
                backgroundImage:
                  "linear-gradient(110deg, oklch(0.72 0.18 265) 0%, oklch(0.72 0.18 285) 35%, oklch(0.68 0.22 305) 65%, oklch(0.72 0.18 265) 100%)",
              }}
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Ative todos os mentores
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
            <p className="mt-2 text-center text-[10px] text-foreground/45">
              Acesso completo · evolução sem limites
            </p>
          </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}