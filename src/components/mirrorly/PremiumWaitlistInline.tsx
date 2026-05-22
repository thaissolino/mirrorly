import { useState } from "react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CtaButton } from "./CtaButton";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { goToApp } from "@/lib/mirrorly-access";
import {
  submitPremiumLead,
  PREMIUM_LEAD_SUCCESS_MESSAGE,
  PREMIUM_LEAD_ERROR_MESSAGE,
} from "@/lib/mirrorly-leads";
import { fbqLead } from "@/lib/meta-pixel";
import { Crown, ArrowRight, CheckCircle2, Lock, Flame } from "lucide-react";

const leadSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  telefone: z.string().trim().min(8, "Telefone inválido").max(25),
});

export function PremiumWaitlistInline() {
  const [form, setForm] = useState({ nome: "", email: "", telefone: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = leadSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Verifique os dados");
      return;
    }
    setLoading(true);
    try {
      const [supabaseRes, sheetsRes] = await Promise.all([
        supabase.from("premium_leads").insert({
          nome: parsed.data.nome,
          email: parsed.data.email,
          telefone: parsed.data.telefone,
          origem: "landing-inline",
        }),
        submitPremiumLead({
          nome: parsed.data.nome,
          email: parsed.data.email,
          whatsapp: parsed.data.telefone,
          origem: "landing-inline",
        }),
      ]);
      if (supabaseRes.error && !sheetsRes.ok) throw supabaseRes.error;
      setDone(true);
      fbqLead({ content_name: "Lista VIP", content_category: "landing-inline" });
      toast.success(PREMIUM_LEAD_SUCCESS_MESSAGE);
      setForm({ nome: "", email: "", telefone: "" });
    } catch (err) {
      console.error(err);
      toast.error(PREMIUM_LEAD_ERROR_MESSAGE);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="planos" className="relative overflow-hidden px-6 py-24 sm:py-28">
      {/* Ambient gradient backdrop — green + purple from logo */}
      <div
        className="absolute left-1/2 top-1/2 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(circle at 30% 50%, oklch(0.72 0.2 150 / 0.45), transparent 60%), radial-gradient(circle at 70% 50%, oklch(0.65 0.23 300 / 0.5), transparent 60%)",
          filter: "blur(90px)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 p-[1.5px] shadow-[0_40px_120px_-30px_oklch(0.65_0.23_300_/_0.55)]">
          {/* Animated gradient border (green + purple) */}
          <div
            className="absolute inset-0 rounded-3xl opacity-90"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.2 150) 0%, oklch(0.55 0.22 280) 50%, oklch(0.68 0.24 310) 100%)",
            }}
            aria-hidden="true"
          />

          <div className="relative rounded-[calc(1.5rem-1.5px)] bg-[oklch(0.13_0.012_270)]/95 p-8 sm:p-12 backdrop-blur-xl">
            {/* Inner ambient glows */}
            <div
              className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full opacity-40 blur-3xl"
              style={{ background: "radial-gradient(circle, oklch(0.72 0.2 150 / 0.55), transparent 70%)" }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full opacity-50 blur-3xl"
              style={{ background: "radial-gradient(circle, oklch(0.65 0.23 300 / 0.6), transparent 70%)" }}
              aria-hidden="true"
            />

            <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
              {/* Pitch */}
              <div>
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-white/90 backdrop-blur">
                  <Crown className="h-3.5 w-3.5" /> Lista VIP · Pré-lançamento
                </div>
                <h2 className="text-balance font-display text-3xl font-semibold leading-[1.05] tracking-tight sm:text-4xl">
                  Garanta seu acesso{" "}
                  <span
                    className="bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(90deg, oklch(0.78 0.2 150), oklch(0.75 0.22 305))",
                    }}
                  >
                    premium antes de todos.
                  </span>
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-white/75">
                  Acesso antecipado aos 12 mentores, recursos avançados e
                  condições exclusivas de lançamento. Vagas limitadas.
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-white/80">
                  {[
                    "12 mentores estratégicos completos",
                    "Análises profundas e padrões inconscientes",
                    "Relatórios mensais em PDF",
                    "Condições especiais de lançamento",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5">
                      <Flame className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.78_0.2_150)]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Form */}
              <div className="relative rounded-2xl border border-white/15 bg-black/30 p-6 backdrop-blur-xl sm:p-7">
                {done ? (
                  <div className="space-y-4 text-center">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[oklch(0.72_0.2_150)]/20 text-[oklch(0.78_0.2_150)]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Você está na lista VIP.</h3>
                    <p className="text-sm text-white/70">{PREMIUM_LEAD_SUCCESS_MESSAGE}</p>
                    <CtaButton variant="premium" size="md" onClick={goToApp} showArrow className="mt-2 w-full">
                      Testar gratuitamente agora
                    </CtaButton>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="vip-nome" className="text-xs uppercase tracking-wider text-white/60">
                        Nome
                      </Label>
                      <Input
                        id="vip-nome"
                        autoComplete="name"
                        value={form.nome}
                        onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                        placeholder="Seu nome completo"
                        className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40"
                        maxLength={100}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="vip-email" className="text-xs uppercase tracking-wider text-white/60">
                        E-mail
                      </Label>
                      <Input
                        id="vip-email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="voce@email.com"
                        className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40"
                        maxLength={255}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="vip-tel" className="text-xs uppercase tracking-wider text-white/60">
                        Telefone / WhatsApp
                      </Label>
                      <Input
                        id="vip-tel"
                        type="tel"
                        autoComplete="tel"
                        value={form.telefone}
                        onChange={(e) => setForm((f) => ({ ...f, telefone: e.target.value }))}
                        placeholder="(11) 99999-9999"
                        className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40"
                        maxLength={25}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="group inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white shadow-[0_10px_40px_-10px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.02] hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))",
                      }}
                    >
                      {loading ? "Registrando..." : "Quero entrar na lista VIP"}
                      {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => void goToApp()}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm text-white/85 transition hover:border-white/30 hover:text-white"
                    >
                      <Lock className="h-3.5 w-3.5" /> Testar versão gratuita
                    </button>

                    <p className="pt-1 text-center text-[11px] leading-relaxed text-white/50">
                      Ao entrar, você concorda em receber comunicações sobre o lançamento.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}