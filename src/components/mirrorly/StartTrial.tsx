import { CtaButton } from "./CtaButton";
import { openMirrorlySession } from "./MirrorlySession";
import { Link } from "@tanstack/react-router";
import { Crown, Flame } from "lucide-react";

export function StartTrial() {
  return (
    <section id="iniciar-teste" className="relative overflow-hidden px-6 py-24 sm:py-28">
      <div
        className="absolute left-1/2 top-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40"
        style={{
          background:
            "radial-gradient(circle, oklch(0.72 0.18 265 / 0.45), transparent 60%)",
          filter: "blur(80px)",
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-2xl">
        <div className="glass relative overflow-hidden rounded-3xl border border-primary/30 px-8 py-12 text-center shadow-[0_40px_120px_-30px_oklch(0.72_0.18_265_/_0.55)] transition-all duration-300 hover:scale-[1.005] hover:border-primary/50 sm:px-12 sm:py-14">
          <div
            className="absolute -inset-px rounded-3xl bg-gradient-to-br from-primary/40 via-[oklch(0.72_0.18_300)]/20 to-transparent opacity-90"
            aria-hidden="true"
          />
          <div className="relative">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-primary">
              <Crown className="h-3.5 w-3.5" /> Lista VIP · Pré-lançamento
            </div>
            <h2 className="text-balance font-display text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
              Seja um dos primeiros a ter{" "}
              <span className="text-gradient-primary">acesso premium.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-balance text-lg text-muted-foreground">
              Acesso antecipado aos 12 mentores premium, recursos avançados e condições
              exclusivas de lançamento. Vagas limitadas.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/planos"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary via-[oklch(0.72_0.18_285)] to-[oklch(0.68_0.22_305)] px-7 py-3.5 text-sm font-medium text-white shadow-[0_10px_40px_-10px_oklch(0.72_0.18_265_/_0.7)] transition-all duration-300 hover:scale-[1.03] hover:brightness-110 active:scale-[0.98]"
              >
                <Flame className="h-4 w-4" /> Quero entrar na lista VIP
              </Link>
              <CtaButton onClick={openMirrorlySession} variant="outline" size="lg">
                Testar grátis agora
              </CtaButton>
            </div>

            <p className="mt-5 text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Exclusividade · Antecipação · Prestígio
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}