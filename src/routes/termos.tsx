import { createFileRoute } from "@tanstack/react-router";
import { PageShell, ProseBlock, ProseSection } from "@/components/mirrorly/PageShell";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de Uso — Mirrorly" },
      { name: "description", content: "Termos de Uso da plataforma Mirrorly: regras, responsabilidades, uso da IA, pagamentos, propriedade intelectual e cancelamento." },
      { property: "og:title", content: "Termos de Uso — Mirrorly" },
      { property: "og:description", content: "Termos de Uso da plataforma Mirrorly: regras, responsabilidades, uso da IA, pagamentos, propriedade intelectual e cancelamento." },
    ],
  }),
  component: TermosPage,
});

function TermosPage() {
  const updated = "Última atualização: 2025";
  return (
    <PageShell
      eyebrow="Termos de Uso"
      title={<>Termos claros<br />para uma jornada honesta.</>}
      subtitle={updated}
    >
      <ProseBlock>
        <ProseSection title="1. Aceitação dos termos">
          <p>Ao criar uma conta ou utilizar o Mirrorly (“plataforma”, “serviço”), você declara ter lido, compreendido e concordado integralmente com estes Termos de Uso. Caso não concorde, interrompa o uso imediatamente.</p>
        </ProseSection>

        <ProseSection title="2. Sobre o serviço">
          <p>O Mirrorly é uma plataforma de mentoria digital baseada em inteligência artificial. Seu objetivo é estimular reflexão, clareza e tomada de decisão. O Mirrorly não é serviço de saúde, terapia, diagnóstico, aconselhamento médico, jurídico, financeiro regulado ou substituto a profissionais.</p>
        </ProseSection>

        <ProseSection title="3. Cadastro e responsabilidades do usuário">
          <p>Você é responsável pela veracidade dos dados informados, pela guarda das credenciais de acesso e por toda atividade realizada na sua conta. O usuário deve ter ao menos 18 anos ou possuir consentimento de responsável legal.</p>
        </ProseSection>

        <ProseSection title="4. Uso da inteligência artificial">
          <p>As respostas geradas pelos mentores são produzidas por modelos de IA com base no seu histórico e contexto. Podem conter imprecisões. Você é o único responsável pelas decisões tomadas a partir delas. O Mirrorly não se responsabiliza por consequências decorrentes do uso das orientações.</p>
        </ProseSection>

        <ProseSection title="5. Limitações de uso">
          <p>É proibido: utilizar a plataforma para fins ilegais, abusivos ou ofensivos; tentar burlar mecanismos de segurança; realizar engenharia reversa; revender, redistribuir ou explorar comercialmente o conteúdo sem autorização; inserir conteúdo de terceiros sem direito.</p>
        </ProseSection>

        <ProseSection title="6. Planos e pagamentos">
          <p>O Mirrorly oferece versão gratuita e oferecerá, em breve, planos premium pagos. Os valores, formas de pagamento e benefícios serão informados no momento da contratação. Tributos aplicáveis poderão incidir conforme legislação vigente.</p>
        </ProseSection>

        <ProseSection title="7. Cancelamento e reembolso">
          <p>O usuário pode cancelar seu plano premium a qualquer momento. O acesso permanece ativo até o fim do ciclo já pago. Reembolsos seguirão a legislação aplicável (Código de Defesa do Consumidor — direito de arrependimento em até 7 dias para contratação online).</p>
        </ProseSection>

        <ProseSection title="8. Propriedade intelectual">
          <p>A marca, identidade visual, software, prompts, fluxos, mentores e demais elementos do Mirrorly são de propriedade exclusiva da empresa, protegidos por direitos autorais e legislação de propriedade intelectual. Suas respostas pessoais permanecem suas.</p>
        </ProseSection>

        <ProseSection title="9. Suspensão e encerramento">
          <p>Podemos suspender ou encerrar contas que violem estes Termos, com ou sem aviso prévio, especialmente em casos de fraude, uso abusivo, ataque à infraestrutura ou conduta ilícita.</p>
        </ProseSection>

        <ProseSection title="10. Alterações dos termos">
          <p>Podemos atualizar estes Termos a qualquer momento. Alterações relevantes serão comunicadas pelo app ou por e-mail. O uso continuado após a publicação implica aceitação das novas condições.</p>
        </ProseSection>

        <ProseSection title="11. Lei aplicável e foro">
          <p>Estes Termos são regidos pela legislação brasileira. Fica eleito o foro da comarca do domicílio do usuário consumidor para resolução de eventuais conflitos.</p>
        </ProseSection>

        <ProseSection title="12. Contato">
          <p>Dúvidas sobre estes Termos: contato@mirrorly.com.br.</p>
        </ProseSection>
      </ProseBlock>
    </PageShell>
  );
}