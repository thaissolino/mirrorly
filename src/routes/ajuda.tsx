import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/mirrorly/PageShell";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Mail, MessageCircle, ShieldCheck, Sparkles, KeyRound, LifeBuoy } from "lucide-react";

export const Route = createFileRoute("/ajuda")({
  head: () => ({
    meta: [
      { title: "Central de Ajuda — Mirrorly" },
      { name: "description", content: "Tire dúvidas sobre as fases, mentores, verdades, plano gratuito, segurança e suporte do Mirrorly." },
      { property: "og:title", content: "Central de Ajuda — Mirrorly" },
      { property: "og:description", content: "Tire dúvidas sobre as fases, mentores, verdades, plano gratuito, segurança e suporte do Mirrorly." },
    ],
  }),
  component: AjudaPage,
});

const FAQ = [
  {
    q: "Como funcionam as 3 fases iniciais do Mirrorly?",
    a: "A Fase 1 mapeia seu momento atual com perguntas estratégicas. A Fase 2 identifica seu perfil dominante. A Fase 3 calibra qual mentor é o mais adequado para a sua realidade neste momento. Só depois disso o mentor principal entra em ação para te conduzir.",
  },
  {
    q: "Como funciona o mentor principal?",
    a: "Cada mentor é uma inteligência treinada para um eixo específico (mentalidade, finanças, propósito etc). Ele lê seu histórico, suas verdades acumuladas e devolve um insight + uma próxima pergunta — provocando reflexão real, sem motivação genérica.",
  },
  {
    q: "O que são as 'verdades' que vou acumulando?",
    a: "Verdades são respostas profundas que você dá ao longo das sessões. Cada verdade aumenta seu nível de consciência dentro do Mirrorly e refina a precisão do mentor. Quanto mais verdades, mais o mentor te conhece.",
  },
  {
    q: "Posso usar o Mirrorly de graça?",
    a: "Sim. A versão gratuita libera o onboarding completo, o seu mentor designado e o uso contínuo de sessões. A versão Premium (em breve) desbloqueará os 12 mentores, troca estratégica entre eles e análises profundas adicionais.",
  },
  {
    q: "Como recupero meu acesso se perder a conta?",
    a: "Use a opção 'Esqueci minha senha' na tela de login com o e-mail cadastrado. Se o e-mail estiver inacessível, escreva para contato@mirrorly.com.br informando o e-mail original e a data aproximada do cadastro.",
  },
  {
    q: "Meus dados estão seguros?",
    a: "Sim. Usamos infraestrutura criptografada, autenticação segura e regras estritas de acesso por usuário (Row Level Security). Suas respostas só podem ser lidas por você. Veja a Política de Privacidade para detalhes.",
  },
  {
    q: "Posso apagar minha conta e meus dados?",
    a: "Sim. Envie a solicitação para contato@mirrorly.com.br a partir do e-mail cadastrado. Removemos sua conta e dados pessoais em até 7 dias úteis, conforme exigências da LGPD.",
  },
  {
    q: "Como falo com o suporte?",
    a: "Pelo e-mail contato@mirrorly.com.br. Atendimento em horário comercial (BRT).",
  },
];

const QUICK = [
  { icon: Sparkles, title: "Como começar", text: "Faça login, complete as 3 fases iniciais e converse com seu mentor." },
  { icon: LifeBuoy, title: "Suporte humano", text: "contato@mirrorly.com.br — resposta em até 1 dia útil." },
  { icon: KeyRound, title: "Recuperar conta", text: "Use 'Esqueci minha senha' na tela de login." },
  { icon: ShieldCheck, title: "Privacidade", text: "Suas respostas são privadas e protegidas por RLS." },
];

function AjudaPage() {
  return (
    <PageShell
      eyebrow="Central de Ajuda"
      title={<>Tudo que você precisa<br />para evoluir com clareza.</>}
      subtitle="Respostas diretas sobre como o Mirrorly funciona, como usar seu mentor e como cuidamos da sua conta."
    >
      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {QUICK.map((q) => (
          <div
            key={q.title}
            className="glass rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-primary/30"
          >
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <q.icon className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-foreground">{q.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{q.text}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-10">
        <h2 className="mb-6 text-2xl font-semibold tracking-tight text-foreground">Perguntas frequentes</h2>
        <Accordion type="single" collapsible className="w-full">
          {FAQ.map((item, idx) => (
            <AccordionItem key={idx} value={`item-${idx}`} className="border-white/10">
              <AccordionTrigger className="text-left text-base text-foreground hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <a
          href="mailto:contato@mirrorly.com.br"
          className="glass group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-primary/40"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">Falar por e-mail</div>
            <div className="text-xs text-muted-foreground">contato@mirrorly.com.br</div>
          </div>
        </a>
        <a
          href="https://wa.me/5500000000000"
          target="_blank"
          rel="noopener noreferrer"
          className="glass group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-primary/40"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">Falar pelo WhatsApp</div>
            <div className="text-xs text-muted-foreground">Atendimento em horário comercial</div>
          </div>
        </a>
      </div>
    </PageShell>
  );
}