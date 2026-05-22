import { useEffect, useState, useCallback } from "react";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  submitPremiumLead,
  PREMIUM_LEAD_SUCCESS_MESSAGE,
  PREMIUM_LEAD_ERROR_MESSAGE,
} from "@/lib/mirrorly-leads";
import { fbqLead } from "@/lib/meta-pixel";
import { ArrowRight, CheckCircle2, Crown, Flame, Loader2 } from "lucide-react";

const OPEN_EVENT = "mirrorly:open-premium-waitlist";

export function openPremiumWaitlist() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

const leadSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  telefone: z.string().trim().min(8, "Telefone inválido").max(25),
});

export function PremiumWaitlistDialog({ origem = "landing-modal" }: { origem?: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nome: "", email: "", telefone: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, handler);
    return () => window.removeEventListener(OPEN_EVENT, handler);
  }, []);

  const handleOpenChange = useCallback((o: boolean) => {
    setOpen(o);
    if (!o) setTimeout(() => setDone(false), 200);
  }, []);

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
          origem,
        }),
        submitPremiumLead({
          nome: parsed.data.nome,
          email: parsed.data.email,
          whatsapp: parsed.data.telefone,
          origem,
        }),
      ]);
      if (supabaseRes.error && !sheetsRes.ok) throw supabaseRes.error;
      setDone(true);
      fbqLead({ content_name: "Lista VIP", content_category: origem });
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg overflow-hidden border-white/10 bg-[oklch(0.10_0.012_270)] p-0 text-foreground sm:rounded-3xl">
        <div className="relative p-[1.5px]">
          <div
            className="absolute inset-0 rounded-3xl opacity-90"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.2 150) 0%, oklch(0.55 0.22 280) 50%, oklch(0.68 0.24 310) 100%)",
            }}
            aria-hidden="true"
          />
          <div className="relative rounded-[calc(1.5rem-1.5px)] bg-[oklch(0.13_0.012_270)]/95 p-7 backdrop-blur-xl sm:p-8">
            <div
              className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full opacity-40 blur-3xl"
              style={{ background: "radial-gradient(circle, oklch(0.72 0.2 150 / 0.55), transparent 70%)" }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-16 bottom-0 h-56 w-56 rounded-full opacity-50 blur-3xl"
              style={{ background: "radial-gradient(circle, oklch(0.65 0.23 300 / 0.6), transparent 70%)" }}
              aria-hidden="true"
            />

            <DialogHeader className="relative space-y-3">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-white/90 backdrop-blur">
                <Crown className="h-3 w-3" /> Lista Premium · Pré-lançamento
              </div>
              <DialogTitle className="text-balance font-display text-2xl font-semibold leading-[1.1] tracking-tight sm:text-[26px]">
                Entre na lista{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, oklch(0.78 0.2 150), oklch(0.75 0.22 305))",
                  }}
                >
                  Premium
                </span>
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-white/70">
                O pagamento ainda não está disponível. Cadastre-se agora e seja
                um dos primeiros a acessar quando abrir.
              </DialogDescription>
            </DialogHeader>

            {done ? (
              <div className="relative mt-5 space-y-4 text-center">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[oklch(0.72_0.2_150)]/20 text-[oklch(0.78_0.2_150)]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Cadastro realizado!
                </h3>
                <p className="text-sm text-white/70">
                  Você será notificado assim que o Premium estiver disponível.
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm text-white/85 transition hover:border-white/30 hover:text-white"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <>
                <ul className="relative mt-5 grid grid-cols-1 gap-2 text-[12.5px] text-white/80 sm:grid-cols-2">
                  {[
                    "12 mentores estratégicos",
                    "Análises profundas e padrões",
                    "Relatórios mensais em PDF",
                    "Condições de lançamento",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <Flame className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[oklch(0.78_0.2_150)]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>

                <form onSubmit={handleSubmit} className="relative mt-6 space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="pwd-nome" className="text-[10px] uppercase tracking-wider text-white/60">
                      Nome completo
                    </Label>
                    <Input
                      id="pwd-nome"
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
                    <Label htmlFor="pwd-email" className="text-[10px] uppercase tracking-wider text-white/60">
                      E-mail
                    </Label>
                    <Input
                      id="pwd-email"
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
                    <Label htmlFor="pwd-tel" className="text-[10px] uppercase tracking-wider text-white/60">
                      Telefone / WhatsApp
                    </Label>
                    <Input
                      id="pwd-tel"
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
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_40px_-10px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      backgroundImage:
                        "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))",
                    }}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Enviando…
                      </>
                    ) : (
                      <>
                        Quero ser dos primeiros
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </>
                    )}
                  </button>

                  <p className="pt-1 text-center text-[10.5px] leading-relaxed text-white/50">
                    Ao cadastrar, você concorda em receber comunicações sobre o lançamento.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
