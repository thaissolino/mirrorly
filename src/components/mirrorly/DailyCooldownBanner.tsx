import { useEffect, useState } from "react";
import { Clock, Loader2 } from "lucide-react";

interface Props {
  /** Next reset timestamp in ms (last message + 3h). */
  resetAt: number;
}

function formatRemaining(ms: number): string {
  // < 1min: tratado em outro estado visual ("Liberando…").
  const totalMin = Math.max(1, Math.floor(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h <= 0) return `${m}min`;
  return `${h}h ${m.toString().padStart(2, "0")}min`;
}

/**
 * Faixa minimalista exibida quando o usuário FREE atinge o limite.
 * Sem aparência de bloqueio: apenas comunica quando o reflexo retorna.
 */
export function DailyCooldownBanner({ resetAt }: Props) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    // Tick rápido para pegar a transição final de "menos de 1min" → liberado
    // sem prender o usuário no estado de espera.
    const id = setInterval(() => setNow(Date.now()), 5_000);
    return () => clearInterval(id);
  }, []);

  const diff = resetAt - now;
  const releasing = diff <= 60_000;

  return (
    <div className="px-5 pt-3 sm:px-8">
      <div
        className="flex items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary/[0.05] px-3.5 py-2 text-[11.5px] font-medium tracking-[0.01em] text-foreground/80 shadow-[0_0_24px_-12px_oklch(0.72_0.18_265_/_0.55)] backdrop-blur-sm"
      >
        {releasing ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary/80" aria-hidden="true" />
            <span>Liberando seu próximo confronto…</span>
          </>
        ) : (
          <>
            <Clock className="h-3.5 w-3.5 text-primary/80" aria-hidden="true" />
            <span>
              Seu próximo confronto estará disponível em{" "}
              <span className="font-semibold text-foreground">
                {formatRemaining(diff)}
              </span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
