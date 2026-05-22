import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  loadProfileSnapshot,
  type ProfileSnapshot,
} from "@/lib/mirrorly-recalibration";
import { PROFILE_CATALOG, type ProfileLabel } from "@/lib/mirrorly-profile-catalog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dominante?: string | null;
  secundario?: string | null;
  emergente?: string | null;
};

export function ProfilesDrawer({
  open,
  onOpenChange,
  dominante,
  secundario,
  emergente,
}: Props) {
  const [snapshot, setSnapshot] = useState<ProfileSnapshot | null>(null);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      const nextSnapshot = await loadProfileSnapshot();
      if (!active) return;
      setSnapshot(nextSnapshot);
    };

    if (open) {
      void refresh();
    }

    return () => {
      active = false;
    };
  }, [open]);

  const resolvedDominante = snapshot?.dominante ?? dominante;
  const resolvedSecundario = snapshot?.secundario ?? secundario;
  const resolvedEmergente = snapshot?.emergente ?? emergente;

  const tagFor = (label: ProfileLabel): string | null => {
    if (label === resolvedDominante) return "Perfil Dominante";
    if (label === resolvedSecundario) return "Perfil Secundário";
    if (label === resolvedEmergente) return "Tendência";
    return null;
  };

  const priority = (label: ProfileLabel): number => {
    if (label === resolvedDominante) return 0;
    if (label === resolvedSecundario) return 1;
    if (label === resolvedEmergente) return 2;
    return 3;
  };

  const orderedProfiles = [...PROFILE_CATALOG].sort(
    (a, b) => priority(a.label) - priority(b.label),
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-l border-white/10 bg-[oklch(0.11_0.012_270)] p-0 sm:max-w-md"
      >
        <div className="flex min-h-full flex-col">
          <SheetHeader className="space-y-0 border-b border-white/5 bg-gradient-to-b from-primary/[0.08] to-transparent px-6 pb-6 pt-8 text-left">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-primary/80">
              Perfis do Espelho
            </p>
            <SheetTitle className="mt-1 font-display text-2xl font-semibold text-foreground">
              Os 8 padrões que o Mirrorly reconhece em você
            </SheetTitle>
            <p className="mt-3 text-xs leading-relaxed text-foreground/55">
              Cada perfil revela uma forma silenciosa de operar — pensar, sentir e
              reagir. Você não é um único perfil: é uma combinação viva que muda
              conforme você evolui.
            </p>
          </SheetHeader>

          <div className="flex-1 space-y-3 px-5 py-6 sm:px-6">
            {orderedProfiles.map((p, i) => {
              const Icon = p.icon;
              const tag = tagFor(p.label);
              const isDominante = p.label === resolvedDominante;
              const isSecundario = p.label === resolvedSecundario;
              const isEmergente =
                p.label === resolvedEmergente && !isDominante && !isSecundario;
              const cardClass = isDominante
                ? "border-primary/60 bg-gradient-to-br from-primary/[0.22] via-primary/[0.08] to-transparent shadow-[0_18px_55px_-15px_oklch(0.72_0.2_265_/_0.85)] ring-1 ring-primary/30 scale-[1.015]"
                : isSecundario
                  ? "border-primary/45 bg-gradient-to-br from-primary/[0.16] via-primary/[0.05] to-transparent shadow-[0_14px_42px_-15px_oklch(0.72_0.2_265_/_0.7)] ring-1 ring-primary/20"
                  : isEmergente
                    ? "border-white/[0.10] bg-white/[0.025]"
                    : "border-white/[0.06] bg-white/[0.015] opacity-90 hover:border-white/15 hover:bg-white/[0.03] hover:opacity-100";
              return (
                <article
                  key={p.label}
                  className={
                    "group relative overflow-hidden rounded-2xl border p-5 transition duration-300 " +
                    cardClass
                  }
                  style={{
                    animation: open
                      ? `fade-up 0.4s ease-out ${i * 35}ms both`
                      : undefined,
                  }}
                >
                  {(isDominante || isSecundario) && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full blur-3xl"
                      style={{
                        background: isDominante
                          ? "radial-gradient(circle, oklch(0.72 0.2 265 / 0.45), transparent 70%)"
                          : "radial-gradient(circle, oklch(0.72 0.2 265 / 0.28), transparent 70%)",
                      }}
                    />
                  )}
                  <header className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={
                          "flex items-center justify-center rounded-xl ring-1 " +
                          (isDominante
                            ? "h-11 w-11 bg-primary/15 ring-primary/40 "
                            : isSecundario
                              ? "h-11 w-11 bg-primary/12 ring-primary/35 "
                              : "h-10 w-10 bg-white/[0.04] ring-white/10 ") +
                          p.accent
                        }
                      >
                        <Icon className={isDominante || isSecundario ? "h-5 w-5" : "h-4 w-4"} />
                      </span>
                      <h3
                        className={
                          "font-display font-semibold text-foreground " +
                          (isDominante || isSecundario ? "text-lg" : "text-base")
                        }
                      >
                        {p.label}
                      </h3>
                    </div>
                    {tag && (
                      <span
                        className={
                          "inline-flex items-center rounded-full font-semibold uppercase tracking-[0.18em] " +
                          (isDominante
                            ? "border border-primary/60 bg-primary/25 px-2.5 py-1 text-[10px] text-primary"
                            : isSecundario
                              ? "border border-primary/45 bg-primary/18 px-2.5 py-1 text-[10px] text-primary"
                              : "border border-white/15 bg-white/10 px-2 py-0.5 text-[9px] text-foreground/70")
                        }
                      >
                        {tag}
                      </span>
                    )}
                  </header>

                  <p className="mt-3 text-[12px] leading-relaxed text-foreground/70">
                    {p.mini}
                  </p>

                  <dl className="mt-4 grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
                    {[
                      { k: "Padrão", v: p.padrao },
                      { k: "Comportamento", v: p.comportamento },
                      { k: "Risco", v: p.risco },
                      { k: "Potencial", v: p.potencial },
                    ].map((row) => (
                      <div
                        key={row.k}
                        className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5"
                      >
                        <dt className="text-[8px] font-semibold uppercase tracking-[0.2em] text-foreground/45">
                          {row.k}
                        </dt>
                        <dd className="mt-1 text-[11.5px] leading-snug text-foreground/80">
                          {row.v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </article>
              );
            })}
          </div>

          <div className="sticky bottom-0 border-t border-white/5 bg-[oklch(0.11_0.012_270)]/95 px-6 py-4 backdrop-blur-md">
            <p className="text-center text-[10px] leading-relaxed text-foreground/45">
              Seu perfil evolui conforme suas respostas e conversas com os mentores.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}