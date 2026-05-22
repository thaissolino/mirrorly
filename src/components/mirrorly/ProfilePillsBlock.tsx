import { useEffect, useState } from "react";
import { TrendingUp, Sparkles, Circle, Info } from "lucide-react";
import { toast } from "sonner";
import {
  acknowledgeLatestSnapshot,
  loadProfileSnapshot,
  type ProfileSnapshot,
} from "@/lib/mirrorly-recalibration";
import { supabase } from "@/integrations/supabase/client";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getProfileEntry } from "@/lib/mirrorly-profile-catalog";

type Props = {
  fallbackDominant: string;
  mentorIcon: React.ComponentType<{ className?: string }>;
  mentorLabel: string;
  onOpenCatalog?: () => void;
};

/**
 * Bloco PERFIL • MENTOR expandido com perfil dominante, secundário e
 * tendência emergente. Recalibração viva — sem quebrar layout existente.
 */
export function ProfilePillsBlock({
  fallbackDominant,
  mentorIcon: MentorIcon,
  mentorLabel,
  onOpenCatalog,
}: Props) {
  const [snapshot, setSnapshot] = useState<ProfileSnapshot | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const s = await loadProfileSnapshot();
      if (!active) return;
      setSnapshot(s);
      if (s?.hasRecentChange && s.changeNarrative) {
        toast("Seu perfil mudou.", {
          description: s.changeNarrative,
          duration: 9000,
        });
        await acknowledgeLatestSnapshot();
      }
    };
    void refresh();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void refresh();
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const dominante = snapshot?.dominante ?? fallbackDominant;
  const secundario = snapshot?.secundario ?? null;
  const emergente = snapshot?.emergente ?? null;
  const dominanteEntry = getProfileEntry(dominante);
  const secundarioEntry = getProfileEntry(secundario);
  const emergenteEntry = getProfileEntry(emergente);

  return (
    <div className="space-y-3">
      {/* Linha de perfis com micro-labels */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {/* Dominante */}
        <ProfilePill
          kind="dominante"
          name={dominante}
          mini={dominanteEntry?.mini ?? null}
          icon={<Sparkles className="h-3 w-3 text-primary" />}
          onOpen={onOpenCatalog}
        />
        {/* Secundário */}
        {secundario && (
          <ProfilePill
            kind="secundario"
            name={secundario}
            mini={secundarioEntry?.mini ?? null}
            icon={
              <Circle className="h-2.5 w-2.5 fill-foreground/40 text-foreground/40" />
            }
            onOpen={onOpenCatalog}
          />
        )}
      </div>

      {/* Tendência + mentor */}
      <div className="flex flex-wrap items-center gap-2">
        {emergente && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onOpenCatalog}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/25 bg-emerald-300/[0.06] px-2.5 py-1 text-[11px] font-medium text-foreground/85 shadow-[0_4px_18px_-10px_oklch(0.78_0.16_160_/_0.55)] transition hover:border-emerald-300/40"
              >
                <TrendingUp className="h-3 w-3 text-emerald-300" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-emerald-200/80">
                  Tendência
                </span>
                <span className="text-foreground/90">{emergente}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[260px] text-[11px] leading-snug">
              {emergenteEntry?.mini ?? "Padrão emergente detectado nas suas últimas respostas."}
            </TooltipContent>
          </Tooltip>
        )}

        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/[0.10] px-2.5 py-1 text-[11px] font-medium text-foreground shadow-[0_4px_18px_-10px_oklch(0.72_0.18_265_/_0.65)]">
          <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-primary/80">
            Mentor
          </span>
          <span className="h-1 w-1 rounded-full bg-primary" />
          <MentorIcon className="h-3 w-3 text-primary" />
          <span className="text-foreground">{mentorLabel}</span>
        </span>

      </div>

      <p className="text-[10px] leading-relaxed text-foreground/45">
        Seu perfil evolui conforme suas respostas, padrões emocionais e
        conversas com os mentores.
      </p>
    </div>
  );
}

function ProfilePill({
  kind,
  name,
  mini,
  icon,
  onOpen,
}: {
  kind: "dominante" | "secundario";
  name: string;
  mini: string | null;
  icon: React.ReactNode;
  onOpen?: () => void;
}) {
  const isDom = kind === "dominante";
  const labelText = isDom ? "Perfil Dominante" : "Perfil Secundário";
  const wrapperClass = isDom
    ? "border-primary/40 bg-primary/[0.08] shadow-[0_4px_18px_-10px_oklch(0.72_0.18_265_/_0.65)]"
    : "border-white/[0.10] bg-white/[0.03]";
  const labelClass = isDom
    ? "text-primary/80"
    : "text-foreground/50";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onOpen}
          className={
            "group flex items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition hover:-translate-y-[1px] " +
            wrapperClass
          }
        >
          <span className="mt-0.5 flex h-5 w-5 items-center justify-center">
            {icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className={"block text-[8.5px] font-semibold uppercase tracking-[0.22em] " + labelClass}>
              {labelText}
            </span>
            <span className="block truncate text-[12.5px] font-medium leading-tight text-foreground">
              {name}
            </span>
          </span>
          <Info className="mt-0.5 h-3 w-3 shrink-0 text-foreground/30 transition group-hover:text-foreground/60" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[280px] text-[11px] leading-snug">
        {mini ?? "Toque em \"Conheça os perfis\" para entender este padrão."}
      </TooltipContent>
    </Tooltip>
  );
}