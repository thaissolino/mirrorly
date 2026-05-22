import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Building2, Users, TrendingUp, Rocket, Mail, Sparkles, BarChart3,
  LayoutDashboard, FileBarChart, Headset, Receipt, ArrowRight,
  Check, CheckCircle2, Loader2,
} from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Nav } from "@/components/mirrorly/Nav";
import { Footer } from "@/components/mirrorly/Footer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PREMIUM_LEAD_ERROR_MESSAGE } from "@/lib/mirrorly-leads";
import { fbqLead } from "@/lib/meta-pixel";
import { supabase } from "@/integrations/supabase/client";
import { PremiumWaitlistDialog } from "@/components/mirrorly/PremiumWaitlistDialog";

export const Route = createFileRoute("/empresas")({
  head: () => ({
    meta: [
      { title: "Mirrorly para Empresas — Desenvolva sua equipe com confronto estratégico" },
      { name: "description", content: "Mentores de IA para empresas: desenvolva inteligência emocional, foco e liderança no seu time. A partir de R$ 29,90/colaborador/mês." },
      { property: "og:title", content: "Mirrorly para Empresas" },
      { property: "og:description", content: "Mentores de IA estratégicos para sua equipe. Painel do gestor, relatório mensal e nota fiscal PJ." },
    ],
  }),
  component: EmpresasPage,
});

const leadSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  empresa: z.string().trim().min(2, "Informe sua empresa").max(120),
  telefone: z.string().trim().min(8, "Telefone inválido").max(25),
  colaboradores: z.enum(["5 a 20", "20 a 50", "50 a 100", "100 a 300", "300+"]),
});

function EmpresasPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-32 top-[8%] h-[560px] w-[560px] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, oklch(0.72 0.2 150 / 0.22), transparent 70%)" }} />
        <div className="absolute -right-40 top-[35%] h-[680px] w-[680px] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, oklch(0.65 0.23 300 / 0.25), transparent 70%)" }} />
      </div>

      <Nav />

      {/* HERO */}
      <section className="relative px-6 pt-36 pb-20 sm:pt-44 sm:pb-28">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[oklch(0.65_0.23_300)]/30 bg-[oklch(0.65_0.23_300)]/[0.08] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[oklch(0.85_0.18_300)] backdrop-blur">
            <Building2 className="h-3.5 w-3.5" /> Mirrorly para Empresas
          </div>
          <h1 className="text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-[60px]">
            Desenvolva sua equipe com{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, oklch(0.78 0.2 150), oklch(0.7 0.22 290), oklch(0.72 0.24 310))" }}>
              confronto estratégico
            </span>{" "}
            — não com treinamento genérico.
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            O Mirrorly oferece mentores de IA especializados que ajudam seus colaboradores a identificar padrões de autossabotagem, desenvolver inteligência emocional e tomar decisões com mais clareza.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3">
            <a href="#formulario" className="group inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium text-white shadow-[0_20px_60px_-15px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.03] hover:brightness-110"
              style={{ backgroundImage: "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))" }}>
              Quero o Mirrorly na minha empresa
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <p className="text-xs text-muted-foreground">Sem compromisso. Nossa equipe entra em contato em até 24h.</p>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {["A partir de 5 colaboradores", "Nota fiscal PJ", "Cobrança unificada", "Suporte prioritário"].map((b) => (
              <span key={b} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-foreground/75">
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* PRICE ANCHOR vs COACH */}
      <section className="relative px-6 pb-20">
        <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-balance font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Uma sessão de coach executivo custa{" "}
              <span className="text-foreground/60 line-through">R$ 300–500</span>.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              O Mirrorly Business o investimento é a partir de <strong className="text-foreground">R$ 29,90 por colaborador por mês</strong>. Acesso ilimitado, 24h por dia, sem agenda, sem deslocamento. Para uma equipe de 10 pessoas, isso é menos do que uma única sessão de coaching para todos.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-3xl p-[1.5px]">
            <div className="absolute inset-0 rounded-3xl" style={{ background: "linear-gradient(135deg, oklch(0.72 0.2 150) 0%, oklch(0.55 0.22 280) 50%, oklch(0.68 0.24 310) 100%)" }} aria-hidden="true" />
            <div className="relative rounded-[calc(1.5rem-1.5px)] bg-[oklch(0.13_0.012_270)]/95 p-8 backdrop-blur-xl">
              <div className="flex items-baseline justify-between gap-4">
                <div className="text-xs uppercase tracking-[0.22em] text-white/60">Coach executivo</div>
                <div className="font-display text-2xl text-white/40 line-through">R$ 300/sessão</div>
              </div>
              <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-white/40">
                <span className="h-px flex-1 bg-white/10" /> vs <span className="h-px flex-1 bg-white/10" />
              </div>
              <div className="flex items-baseline gap-2">
                <div className="font-display text-5xl font-semibold text-white">R$ 29,90</div>
              </div>
              <p className="mt-2 text-sm text-white/75">/colaborador/mês — acesso ilimitado</p>
            </div>
          </div>
        </div>
      </section>

      {/* PARA QUEM É */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Para quem é</div>
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Para quem é o Mirrorly Business
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {[
              { icon: Users, title: "RH e People", text: "Que quer ferramentas reais de desenvolvimento além de treinamentos pontuais." },
              { icon: TrendingUp, title: "Gestores de equipe", text: "Que lidam com colaboradores travados, baixa execução ou conflitos de comunicação." },
              { icon: Building2, title: "Empresas em crescimento", text: "Que precisam desenvolver liderança interna sem os custos de coaching individual." },
              { icon: Rocket, title: "Startups e scale-ups", text: "Que querem cultura de autoconhecimento e alta performance desde o início." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-3xl border border-white/10 bg-white/[0.02] p-7 backdrop-blur-xl transition hover:border-white/20">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.04] text-[oklch(0.78_0.2_150)] ring-1 ring-white/10">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Processo</div>
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">Como funciona</h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {[
              { n: "01", icon: Mail, title: "Você entra em contato", text: "Preenche o formulário e nossa equipe entra em contato em até 24h para entender o perfil da equipe." },
              { n: "02", icon: Users, title: "Cadastramos seus colaboradores", text: "Você nos manda a lista. A gente configura os acessos e cada colaborador recebe um convite por e-mail." },
              { n: "03", icon: Sparkles, title: "Cada um faz seu onboarding", text: "As 12 perguntas iniciais identificam o perfil de cada colaborador e direcionam para o mentor ideal." },
              { n: "04", icon: BarChart3, title: "Você acompanha a evolução", text: "Relatório mensal consolidado com engajamento, estágios e áreas trabalhadas pela equipe." },
            ].map(({ n, icon: Icon, title, text }) => (
              <div key={title} className="relative rounded-3xl border border-white/10 bg-white/[0.02] p-7 backdrop-blur-xl">
                <div className="absolute right-6 top-6 font-display text-xs tracking-[0.2em] text-foreground/30">{n}</div>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.04] text-[oklch(0.75_0.22_300)] ring-1 ring-white/10">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MENTORES */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Mentores</div>
          <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Mentores estratégicos para o ambiente corporativo
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Os colaboradores têm acesso a todos os 12 mentores. Para empresas, o sistema prioriza automaticamente:
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {["Gestão e Liderança", "Foco e Disciplina", "Inteligência Emocional", "Carreira e Negócios", "Ansiedade e Controle Mental"].map((m) => (
              <span key={m} className="rounded-full border border-[oklch(0.65_0.23_300)]/35 bg-[oklch(0.65_0.23_300)]/[0.12] px-4 py-1.5 text-xs font-medium text-[oklch(0.88_0.16_300)] backdrop-blur">
                {m}
              </span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {["Clareza e Direção", "Autossabotagem", "Empreendedorismo e Negócios"].map((m) => (
              <span key={m} className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-foreground/70">
                {m}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* O QUE ESTÁ INCLUSO */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Incluso no plano</div>
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Tudo que está incluso no plano Business
            </h2>
          </div>
          <div className="space-y-4">
            {[
              { icon: LayoutDashboard, title: "Painel do gestor", text: "Visão agregada da equipe — engajamento semanal, estágios, mentores mais usados e evolução geral. Sem acesso às conversas individuais, preservando a privacidade de cada colaborador." },
              { icon: FileBarChart, title: "Relatório mensal de equipe em PDF", text: "Documento consolidado com nível médio de consciência, áreas mais trabalhadas, estágios e comparativo com o mês anterior. Pronto para apresentar em reuniões de RH ou diretoria." },
              { icon: Users, title: "Onboarding guiado para equipes", text: "E-mail de boas-vindas personalizado com o nome da empresa, tutorial de primeiros passos e as 12 perguntas direcionadas para o contexto profissional." },
              { icon: Headset, title: "Suporte prioritário por WhatsApp", text: "Canal direto com a equipe Mirrorly. Resposta em até 4h em dias úteis para dúvidas sobre uso, relatórios e configuração." },
              { icon: Receipt, title: "Fatura unificada com nota fiscal PJ", text: "Uma cobrança mensal para toda a equipe com emissão de NF para o CNPJ da empresa. Sem cartão individual de cada colaborador." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-5 rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-xl sm:p-7">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/[0.04] text-[oklch(0.78_0.2_150)] ring-1 ring-white/10">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold tracking-tight">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING POR FAIXA */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Pricing</div>
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Planos por tamanho de equipe
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {[
              { faixa: "5 a 20 colaboradores", price: "R$ 29,90", sub: "/colaborador/mês · mín. R$ 149,50/mês", highlight: true,
                items: ["12 mentores desbloqueados", "Painel do gestor", "Relatório PDF mensal", "Suporte prioritário", "Nota fiscal PJ"] },
              { faixa: "21 a 50 colaboradores", price: "R$ 24,90", sub: "/colaborador/mês · mín. R$ 522,90/mês", highlight: false,
                items: ["Tudo da faixa anterior", "Onboarding personalizado", "Reunião mensal de acompanhamento"] },
              { faixa: "51 a 100 colaboradores", price: "R$ 19,90", sub: "/colaborador/mês · mín. R$ 1.014,90/mês", highlight: false,
                items: ["Tudo da faixa anterior", "Integração com RH (em breve)"] },
              { faixa: "100+ colaboradores", price: "Sob consulta", sub: "Contrato anual · condições especiais", highlight: false,
                items: ["Tudo incluso", "Customização de onboarding", "SLA garantido"] },
            ].map(({ faixa, price, sub, highlight, items }) => (
              <div key={faixa} className={"relative flex flex-col rounded-3xl p-[1.5px] " + (highlight ? "shadow-[0_30px_80px_-30px_oklch(0.65_0.23_300_/_0.55)]" : "")}>
                {highlight && (
                  <div className="absolute inset-0 rounded-3xl" style={{ background: "linear-gradient(135deg, oklch(0.72 0.2 150) 0%, oklch(0.55 0.22 280) 50%, oklch(0.68 0.24 310) 100%)" }} aria-hidden="true" />
                )}
                <div className={"relative flex h-full flex-col rounded-[calc(1.5rem-1.5px)] p-7 " + (highlight ? "bg-[oklch(0.13_0.012_270)]/95 backdrop-blur-xl" : "border border-white/10 bg-white/[0.02] backdrop-blur-xl")}>
                  <div className="mb-2 text-[10.5px] uppercase tracking-[0.22em] text-muted-foreground">{faixa}</div>
                  <div className="flex items-baseline gap-2">
                    <div className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{price}</div>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">{sub}</p>
                  <div className="mt-6 h-px w-full bg-white/10" />
                  <ul className="mt-5 space-y-2.5 text-sm text-foreground/85">
                    {items.map((it) => (
                      <li key={it} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.78_0.2_150)]" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <a href="#formulario" className={"inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition " + (highlight
                      ? "text-white shadow-[0_10px_40px_-10px_oklch(0.65_0.23_300_/_0.7)] hover:brightness-110"
                      : "border border-white/10 bg-white/[0.03] text-foreground/85 hover:border-white/20 hover:text-foreground")}
                      style={highlight ? { backgroundImage: "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))" } : undefined}>
                      Falar com a equipe
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FORM */}
      <EmpresasForm />

      <Footer />
      <PremiumWaitlistDialog origem="empresas-modal" />
    </main>
  );
}

function EmpresasForm() {
  const [form, setForm] = useState({
    nome: "", email: "", empresa: "", telefone: "", colaboradores: "5 a 20" as const,
  });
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
      const { error } = await supabase.from("company_leads").insert({
        full_name: parsed.data.nome,
        corporate_email: parsed.data.email,
        company_name: parsed.data.empresa,
        phone_whatsapp: parsed.data.telefone,
        collaborators_range: parsed.data.colaboradores,
      });
      if (error) throw error;
      setDone(true);
      fbqLead({ content_name: "Mirrorly Business", content_category: "empresas" });
      toast.success("Recebemos suas informações. Nossa equipe entrará em contato em até 24h.");
      setForm({ nome: "", email: "", empresa: "", telefone: "", colaboradores: "5 a 20" });
    } catch (err) {
      console.error(err);
      toast.error(PREMIUM_LEAD_ERROR_MESSAGE);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="formulario" className="relative scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Pronto para desenvolver sua equipe de verdade?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Preencha o formulário e nossa equipe entra em contato em até 24h com uma proposta personalizada.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl p-[1.5px]">
          <div className="absolute inset-0 rounded-3xl opacity-90" style={{ background: "linear-gradient(135deg, oklch(0.72 0.2 150) 0%, oklch(0.55 0.22 280) 50%, oklch(0.68 0.24 310) 100%)" }} aria-hidden="true" />
          <div className="relative rounded-[calc(1.5rem-1.5px)] bg-[oklch(0.13_0.012_270)]/95 p-7 backdrop-blur-xl sm:p-9">
            {done ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[oklch(0.72_0.2_150)]/20 text-[oklch(0.78_0.2_150)]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white">Recebemos suas informações.</h3>
                <p className="text-sm text-white/70">Nossa equipe entrará em contato em até 24h.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-nome" className="text-[10px] uppercase tracking-wider text-white/60">Nome completo</Label>
                    <Input id="emp-nome" autoComplete="name" value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} placeholder="Seu nome completo" className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40" maxLength={100} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-email" className="text-[10px] uppercase tracking-wider text-white/60">E-mail corporativo</Label>
                    <Input id="emp-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="voce@empresa.com" className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40" maxLength={255} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-empresa" className="text-[10px] uppercase tracking-wider text-white/60">Empresa</Label>
                    <Input id="emp-empresa" autoComplete="organization" value={form.empresa} onChange={(e) => setForm((f) => ({ ...f, empresa: e.target.value }))} placeholder="Nome da empresa" className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40" maxLength={120} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="emp-tel" className="text-[10px] uppercase tracking-wider text-white/60">Telefone / WhatsApp</Label>
                    <Input id="emp-tel" type="tel" autoComplete="tel" value={form.telefone} onChange={(e) => setForm((f) => ({ ...f, telefone: e.target.value }))} placeholder="(11) 99999-9999" className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40" maxLength={25} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="emp-col" className="text-[10px] uppercase tracking-wider text-white/60">Número aproximado de colaboradores</Label>
                  <select
                    id="emp-col"
                    value={form.colaboradores}
                    onChange={(e) => setForm((f) => ({ ...f, colaboradores: e.target.value as typeof f.colaboradores }))}
                    className="h-11 w-full rounded-md border border-white/15 bg-white/5 px-3 text-sm text-white outline-none focus:border-white/30"
                    required
                  >
                    <option value="5 a 20">5 a 20</option>
                    <option value="20 a 50">20 a 50</option>
                    <option value="50 a 100">50 a 100</option>
                    <option value="100 a 300">100 a 300</option>
                    <option value="300+">300+</option>
                  </select>
                </div>

                <button type="submit" disabled={loading}
                  className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_40px_-10px_oklch(0.65_0.23_300_/_0.7)] transition-all duration-300 hover:scale-[1.01] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ backgroundImage: "linear-gradient(90deg, oklch(0.65 0.2 150), oklch(0.6 0.22 285), oklch(0.62 0.24 310))" }}>
                  {loading ? (<><Loader2 className="h-4 w-4 animate-spin" /> Enviando…</>) : (<>Quero o Mirrorly na minha empresa <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></>)}
                </button>
                <p className="pt-1 text-center text-[10.5px] leading-relaxed text-white/50">
                  Sem compromisso · Proposta em 24h · A partir de 5 colaboradores
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

