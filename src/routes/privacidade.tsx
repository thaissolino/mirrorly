import { createFileRoute } from "@tanstack/react-router";
import { PageShell, ProseBlock, ProseSection } from "@/components/mirrorly/PageShell";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — Mirrorly" },
      { name: "description", content: "Como o Mirrorly coleta, armazena, protege e utiliza seus dados. LGPD e GDPR friendly." },
      { property: "og:title", content: "Política de Privacidade — Mirrorly" },
      { property: "og:description", content: "Como o Mirrorly coleta, armazena, protege e utiliza seus dados. LGPD e GDPR friendly." },
    ],
  }),
  component: PrivacidadePage,
});

function PrivacidadePage() {
  return (
    <PageShell
      eyebrow="Privacidade"
      title={<>Sua verdade<br />é privada por design.</>}
      subtitle="Transparência sobre o que coletamos, como protegemos e quais são seus direitos."
    >
      <ProseBlock>
        <ProseSection title="1. Quem somos">
          <p>O Mirrorly é o controlador dos dados pessoais tratados nesta plataforma. Para qualquer assunto relacionado a privacidade, fale com nosso encarregado: contato@mirrorly.com.br.</p>
        </ProseSection>

        <ProseSection title="2. Dados que coletamos">
          <ul className="list-disc space-y-1 pl-6">
            <li><strong>Cadastro:</strong> nome, e-mail, foto de perfil (quando autenticação social é usada).</li>
            <li><strong>Conteúdo gerado por você:</strong> respostas, verdades, insights e progresso nas sessões.</li>
            <li><strong>Dados técnicos:</strong> identificadores de sessão, logs de acesso, dispositivo e navegador.</li>
            <li><strong>Marketing (opcional):</strong> dados informados em formulários de lista VIP.</li>
          </ul>
        </ProseSection>

        <ProseSection title="3. Como usamos seus dados">
          <ul className="list-disc space-y-1 pl-6">
            <li>Operar o serviço, autenticar acesso e personalizar a experiência com seu mentor.</li>
            <li>Calibrar respostas da IA com base no seu histórico, mantendo continuidade entre sessões.</li>
            <li>Melhorar a plataforma de forma agregada e anonimizada.</li>
            <li>Enviar comunicações operacionais e, mediante consentimento, novidades e ofertas.</li>
          </ul>
        </ProseSection>

        <ProseSection title="4. Armazenamento (Supabase)">
          <p>Seus dados são armazenados em infraestrutura Supabase com criptografia em trânsito (TLS) e em repouso. O acesso é protegido por <em>Row Level Security</em> — apenas você pode ler suas próprias respostas, insights e progresso.</p>
        </ProseSection>

        <ProseSection title="5. Compartilhamento">
          <p>Não vendemos dados pessoais. Compartilhamos somente com fornecedores essenciais para operar o serviço (autenticação, hospedagem, processamento de IA), sob acordos de confidencialidade e finalidade restrita.</p>
        </ProseSection>

        <ProseSection title="6. Cookies e tecnologias semelhantes">
          <p>Utilizamos cookies essenciais (sessão, autenticação, preferências) e cookies analíticos para entender o uso agregado da plataforma. Você pode bloquear cookies não essenciais nas configurações do seu navegador.</p>
        </ProseSection>

        <ProseSection title="7. Marketing e comunicações">
          <p>Comunicações de marketing acontecem apenas com sua autorização. Você pode descadastrar a qualquer momento pelo link no rodapé dos e-mails ou solicitando via contato@mirrorly.com.br.</p>
        </ProseSection>

        <ProseSection title="8. Seus direitos (LGPD/GDPR)">
          <p>Você pode solicitar a qualquer momento:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Acesso, correção ou portabilidade dos seus dados.</li>
            <li>Exclusão da conta e dos dados pessoais associados.</li>
            <li>Revogação de consentimentos.</li>
            <li>Informação sobre compartilhamentos com terceiros.</li>
          </ul>
          <p>Solicitações: contato@mirrorly.com.br — atendimento em até 15 dias úteis.</p>
        </ProseSection>

        <ProseSection title="9. Segurança">
          <p>Adotamos medidas técnicas e organizacionais adequadas para proteger seus dados: criptografia, autenticação segura, controle de acesso por usuário, monitoramento e princípio do menor privilégio.</p>
        </ProseSection>

        <ProseSection title="10. Retenção">
          <p>Mantemos seus dados enquanto sua conta estiver ativa ou conforme exigido por obrigações legais. Após exclusão, dados pessoais são eliminados em até 30 dias, exceto registros mínimos exigidos por lei.</p>
        </ProseSection>

        <ProseSection title="11. Atualizações desta política">
          <p>Podemos atualizar esta política periodicamente. Mudanças relevantes serão comunicadas no app ou por e-mail.</p>
        </ProseSection>
      </ProseBlock>
    </PageShell>
  );
}