import { useEffect, useState } from "react";
import { Sparkles, Circle } from "lucide-react";
import {
  loadProfileSnapshot,
  type ProfileSnapshot,
} from "@/lib/mirrorly-recalibration";
import { supabase } from "@/integrations/supabase/client";

type Props = {
  fallbackDominant: string;
  onOpenCatalog?: () => void;
};

/**
 * Linha compacta com Perfil Dominante + Secundário lado a lado.
 * Visual leve, próprio para a Home — abaixo do Nível de Consciência.
 */
export function HomeProfilesPills({ fallbackDominant, onOpenCatalog }: Props) {
  const [snapshot, setSnapshot] = useState<ProfileSnapshot | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const s = await loadProfileSnapshot();
      if (!active) return;
      setSnapshot(s);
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

  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={onOpenCatalog}
        className="group flex min-w-0 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/[0.08] px-2.5 py-1.5 text-left transition hover:border-primary/50"
      >
        <Sparkles className="h-3 w-3 shrink-0 text-primary" />
        <span className="min-w-0 flex-1 truncate">
          <span className="block text-[8px] font-semibold uppercase tracking-[0.18em] text-primary/80 leading-none">
            Perfil Dominante
          </span>
          <span className="mt-0.5 block truncate text-[11.5px] font-medium leading-tight text-foreground">
            {dominante}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={onOpenCatalog}
        disabled={!secundario}
        className="group flex min-w-0 items-center gap-1.5 rounded-full border border-white/[0.10] bg-white/[0.03] px-2.5 py-1.5 text-left transition hover:border-white/20 disabled:opacity-50"
      >
        <Circle className="h-2.5 w-2.5 shrink-0 fill-foreground/40 text-foreground/40" />
        <span className="min-w-0 flex-1 truncate">
          <span className="block text-[8px] font-semibold uppercase tracking-[0.18em] text-foreground/50 leading-none">
            Perfil Secundário
          </span>
          <span className="mt-0.5 block truncate text-[11.5px] font-medium leading-tight text-foreground/85">
            {secundario ?? "—"}
          </span>
        </span>
      </button>
    </div>
  );
}