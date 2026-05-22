import { useEffect, useMemo, useState } from "react";
import {
  Trophy,
  Crown,
  Sparkles,
  Flame,
  ChevronDown,
  EyeOff,
  Eye,
  Loader2,
  Medal,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  fetchMentorLeaderboard,
  fetchGlobalLeaderboard,
  fetchMyRankingPrefs,
  updateMyRankingPrefs,
  getStageLabel,
  getGlobalPrestige,
  type RankingRow,
  type RankingSortBy,
} from "@/lib/mirrorly-rankings";
import type { MentorLabel } from "@/lib/mirrorly-mentor-storage";
import { toast } from "sonner";

const MENTOR_OPTIONS: { value: MentorLabel | "global"; label: string }[] = [
  { value: "global", label: "Ranking Global" },
  { value: "Mentalidade e Crescimento", label: "Mentalidade" },
  { value: "Finanças e Investimentos", label: "Finanças" },
  { value: "Foco e Disciplina", label: "Foco e Disciplina" },
  { value: "Clareza e Direção", label: "Clareza e Direção" },
  { value: "Autossabotagem", label: "Autossabotagem" },
  { value: "Vida Social", label: "Vida Social" },
  { value: "Ansiedade e Controle Mental", label: "Ansiedade" },
  { value: "Carreira e Negócios", label: "Carreira e Negócios" },
  { value: "Gestão e Liderança", label: "Gestão e Liderança" },
  { value: "Inteligência Emocional", label: "Inteligência Emocional" },
  { value: "Fé, Propósito e Direção Espiritual", label: "Fé e Propósito" },
  { value: "Empreendedorismo Cristão", label: "Empreendedorismo Cristão" },
];

const SORT_OPTIONS: { value: RankingSortBy; label: string }[] = [
  { value: "nivel", label: "Nível de Consciência" },
  { value: "verdades", label: "Verdades Encaradas" },
  { value: "atividade", label: "Atividade Recente" },
];

function tierGradient(tier: string): string {
  switch (tier) {
    // Estágios por mentor
    case "despertar":
      return "from-sky-400 via-blue-400 to-indigo-400";
    case "ruptura":
      return "from-rose-400 via-pink-400 to-fuchsia-400";
    case "reconstrucao":
      return "from-cyan-400 via-teal-400 to-emerald-400";
    case "expansao":
      return "from-violet-400 via-purple-400 to-fuchsia-400";
    case "ascensao":
      return "from-amber-300 via-yellow-400 to-orange-400";
    case "identidade":
      return "from-indigo-300 via-violet-300 to-fuchsia-300";
    case "elite":
      return "from-yellow-200 via-amber-300 to-yellow-500";
    case "maestria":
      return "from-amber-200 via-yellow-300 to-amber-500";
    // Prestígio global
    case "apice":
      return "from-zinc-300 via-zinc-200 to-zinc-400";
    case "dominio":
      return "from-sky-300 via-cyan-300 to-teal-300";
    case "arquiteto":
      return "from-violet-400 via-fuchsia-400 to-pink-400";
    case "transcendencia":
      return "from-fuchsia-300 via-purple-300 to-indigo-300";
    case "lenda":
      return "from-amber-200 via-orange-300 to-rose-400";
    default:
      return "from-zinc-400 via-zinc-300 to-zinc-500";
  }
}

function PositionBadge({ pos }: { pos: number }) {
  if (pos === 1)
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 text-[oklch(0.10_0.012_270)] shadow-[0_0_24px_-4px_oklch(0.85_0.18_85_/_0.6)]">
        <Crown className="h-4 w-4" strokeWidth={2.5} />
      </div>
    );
  if (pos === 2)
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-zinc-200 to-zinc-400 text-[oklch(0.10_0.012_270)]">
        <Medal className="h-4 w-4" strokeWidth={2.5} />
      </div>
    );
  if (pos === 3)
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-700 text-[oklch(0.10_0.012_270)]">
        <Medal className="h-4 w-4" strokeWidth={2.5} />
      </div>
    );
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] font-display text-sm font-medium tabular-nums text-foreground/60">
      {pos}
    </div>
  );
}

function RankCard({
  row,
  position,
  isMe,
  isGlobal,
}: {
  row: RankingRow;
  position: number;
  isMe: boolean;
  isGlobal: boolean;
}) {
  // No ranking global → mostra Prestígio Global (a partir de 400 verdades).
  // No ranking por mentor → mostra Estágio Oficial baseado no nível.
  const global = isGlobal ? getGlobalPrestige(row.verdades_encaradas) : null;
  const stage = !isGlobal ? getStageLabel(row.nivel_consciencia) : null;
  const badge = isGlobal
    ? global
      ? { label: global.label, tier: global.tier }
      : null
    : stage
      ? { label: stage.label, tier: stage.tier }
      : null;
  const grad = badge ? tierGradient(badge.tier) : "";

  return (
    <div
      className={
        "group relative flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition " +
        (isMe
          ? "border-primary/40 bg-primary/[0.06] shadow-[0_0_32px_-12px_oklch(0.65_0.20_280_/_0.5)]"
          : "border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]")
      }
    >
      <PositionBadge pos={position} />

      {/* Avatar */}
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/10 bg-white/[0.04]">
        {row.display_avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={row.display_avatar}
            alt={row.display_name}
            className="aspect-square h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-foreground/45">
            {row.display_name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      {/* Identity + badge */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-foreground/90">
            {isMe ? "Você" : row.display_name}
          </p>
          {badge && (
            <span
              className={
                "inline-flex items-center gap-1 rounded-full bg-gradient-to-r px-1.5 py-[1px] text-[9px] font-semibold uppercase tracking-[0.14em] text-[oklch(0.10_0.012_270)] " +
                grad
              }
            >
              <Sparkles className="h-2.5 w-2.5" strokeWidth={3} />
              {badge.label}
            </span>
          )}
        </div>
        <div className="mt-1 flex items-center gap-2 text-[11px] text-foreground/45">
          {isGlobal ? (
            <span className="tabular-nums">Nível {row.nivel_consciencia}</span>
          ) : (
            <span className="tabular-nums">{row.verdades_encaradas} verdades</span>
          )}
          {row.last_activity_at ? (
            <>
              <span className="opacity-40">·</span>
              <span>{formatRelative(row.last_activity_at)}</span>
            </>
          ) : null}
        </div>
      </div>

      {/* Métrica direita: nível (mentor) ou verdades totais (global) */}
      <div className="flex flex-col items-end">
        <span className="font-display text-xl font-semibold tabular-nums text-foreground/90">
          {isGlobal ? row.verdades_encaradas : row.nivel_consciencia}
        </span>
        <span className="text-[9px] uppercase tracking-[0.18em] text-foreground/40">
          {isGlobal ? "verdades" : "nível"}
        </span>
      </div>
    </div>
  );
}

function formatRelative(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "agora";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d`;
  const months = Math.floor(days / 30);
  return `${months}mes`;
}

export function RankingsDrawer({
  open,
  onOpenChange,
  userId,
  activeMentor,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  userId: string | null;
  activeMentor: MentorLabel;
}) {
  const [selectedMentor, setSelectedMentor] = useState<MentorLabel | "global">(
    "global",
  );
  const [sortBy, setSortBy] = useState<RankingSortBy>("nivel");
  const [rows, setRows] = useState<RankingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [prefsAnonymous, setPrefsAnonymous] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Inicializa com mentor ativo do usuário ao abrir
  useEffect(() => {
    if (open) setSelectedMentor("global");
  }, [open, activeMentor]);

  // Carrega prefs
  useEffect(() => {
    if (!open || !userId) return;
    fetchMyRankingPrefs(userId).then((p) =>
      setPrefsAnonymous(p.display_mode === "anonymous"),
    );
  }, [open, userId]);

  // Carrega leaderboard
  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const data =
          selectedMentor === "global"
            ? await fetchGlobalLeaderboard(100)
            : await fetchMentorLeaderboard({
                mentorLabel: selectedMentor,
                sortBy,
                limit: 100,
              });
        if (!active) return;
        setRows(data);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [open, selectedMentor, sortBy]);

  const myPosition = useMemo(() => {
    if (!userId) return null;
    const idx = rows.findIndex((r) => r.user_id === userId);
    return idx >= 0 ? idx + 1 : null;
  }, [rows, userId]);

  const myRow = useMemo(() => {
    if (!userId) return null;
    return rows.find((r) => r.user_id === userId) ?? null;
  }, [rows, userId]);

  const totalCompetitors = rows.length;

  const togglePrivacy = async () => {
    if (!userId) return;
    const next = !prefsAnonymous;
    setPrefsAnonymous(next);
    try {
      await updateMyRankingPrefs({
        userId,
        display_mode: next ? "anonymous" : "real",
      });
      toast.success(
        next
          ? "Você agora aparece anonimamente no ranking"
          : "Você agora aparece com seu nome no ranking",
      );
      // Recarrega para refletir a mudança
      const data =
        selectedMentor === "global"
          ? await fetchGlobalLeaderboard(100)
          : await fetchMentorLeaderboard({
              mentorLabel: selectedMentor,
              sortBy,
              limit: 100,
            });
      setRows(data);
    } catch {
      setPrefsAnonymous(!next);
      toast.error("Não foi possível atualizar sua preferência");
    }
  };

  const currentMentorLabel =
    MENTOR_OPTIONS.find((m) => m.value === selectedMentor)?.label ??
    "Ranking Global";
  const isGlobal = selectedMentor === "global";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-white/5 bg-[oklch(0.10_0.012_270)] p-0 sm:max-w-lg"
      >
        <SheetHeader className="border-b border-white/5 px-6 py-5">
          <SheetTitle className="flex items-center gap-2 font-display text-xl">
            <Trophy className="h-5 w-5 text-amber-300" />
            Rankings
          </SheetTitle>
          <p className="text-xs text-foreground/45">
            Cada mentor é uma arena. Suba de consciência, encare verdades e conquiste
            seu posto.
          </p>
        </SheetHeader>

        <div className="px-6 py-5">
          {/* Hero — minha posição */}
          {myRow && myPosition ? (
            <div className="mb-5 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-primary/[0.10] via-violet-500/[0.06] to-transparent p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-foreground/45">
                    Sua posição
                  </p>
                  <p className="mt-1 font-display text-3xl font-semibold tabular-nums">
                    #{myPosition}
                    <span className="ml-2 text-base font-normal text-foreground/40">
                      de {totalCompetitors}
                    </span>
                  </p>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-foreground/40">
                    Verdades encaradas
                  </span>
                  <span className="font-display text-2xl font-semibold tabular-nums">
                    {myRow.verdades_encaradas}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-foreground/55">
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                Continue. Cada verdade encarada te aproxima do próximo posto.
              </div>
            </div>
          ) : !loading && userId ? (
            <div className="mb-5 rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-center">
              <p className="text-sm text-foreground/55">
                Você ainda não pontua em <span className="text-foreground/85">{currentMentorLabel}</span>.
              </p>
              <p className="mt-1 text-xs text-foreground/40">
                Encare a primeira verdade com esse mentor para entrar no ranking.
              </p>
            </div>
          ) : null}

          {/* Filtros */}
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-sm text-foreground/75 transition hover:border-white/10"
            >
              <span className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-[0.16em] text-foreground/40">
                  Mentor
                </span>
                <span className="font-medium">{currentMentorLabel}</span>
              </span>
              <ChevronDown
                className={
                  "h-4 w-4 transition " + (showFilters ? "rotate-180" : "")
                }
              />
            </button>

            {showFilters && (
              <div className="mt-2 space-y-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <div>
                  <p className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-foreground/40">
                    Mentor
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {MENTOR_OPTIONS.map((m) => (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setSelectedMentor(m.value)}
                        className={
                          "rounded-full border px-2.5 py-1 text-[11px] transition " +
                          (selectedMentor === m.value
                            ? "border-primary/60 bg-primary/15 text-foreground"
                            : "border-white/10 bg-white/[0.02] text-foreground/55 hover:border-white/20")
                        }
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedMentor !== "global" && (
                  <div>
                    <p className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-foreground/40">
                      Ordenar por
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SORT_OPTIONS.map((s) => (
                        <button
                          key={s.value}
                          type="button"
                          onClick={() => setSortBy(s.value)}
                          className={
                            "rounded-full border px-2.5 py-1 text-[11px] transition " +
                            (sortBy === s.value
                              ? "border-primary/60 bg-primary/15 text-foreground"
                              : "border-white/10 bg-white/[0.02] text-foreground/55 hover:border-white/20")
                          }
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {isGlobal && (
                  <p className="text-[10px] leading-relaxed text-foreground/40">
                    Ranking global ordenado por <span className="text-foreground/65">verdades encaradas totais</span> em todos os mentores.
                  </p>
                )}

                {/* Privacidade */}
                {userId && (
                  <button
                    type="button"
                    onClick={togglePrivacy}
                    className="flex w-full items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-xs text-foreground/65 transition hover:border-white/15"
                  >
                    <span className="flex items-center gap-2">
                      {prefsAnonymous ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {prefsAnonymous
                        ? "Você aparece anonimamente"
                        : "Você aparece com seu nome real"}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-primary/80">
                      Mudar
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Lista */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-5 w-5 animate-spin text-foreground/40" />
            </div>
          ) : rows.length === 0 ? (
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] py-12 text-center">
              <Trophy className="mx-auto h-8 w-8 text-foreground/25" />
              <p className="mt-3 text-sm text-foreground/55">
                Esta arena ainda está silenciosa.
              </p>
              <p className="mt-1 text-xs text-foreground/35">
                Seja o primeiro a deixar sua marca.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {rows.map((r, i) => (
                <RankCard
                  key={r.user_id + r.mentor_label}
                  row={r}
                  position={i + 1}
                  isMe={r.user_id === userId}
                  isGlobal={isGlobal}
                />
              ))}
            </div>
          )}

          <p className="mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-foreground/30">
            Top 100 · Atualizado em tempo real
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
