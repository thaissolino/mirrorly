
# Conversas independentes por mentor + controle real de uso diário

Duas estruturas grandes em paralelo. Implementação dividida em fases claras para não quebrar nada do que já existe (consciousness engine, ranking, anti-loop, OpenAI integration, perfis).

---

## PARTE 1 — 12 conversas independentes (uma por mentor)

### Hoje
- Existe uma "timeline única" (`mirrorly-history`) compartilhada entre todos os mentores.
- Ao trocar de mentor, o chat reaproveita pergunta ativa antiga / mistura contexto.
- Não existe apresentação inicial específica por mentor.

### Objetivo
Cada mentor = consciência independente, com:
- histórico próprio (mensagens isoladas)
- pergunta ativa própria
- memória de contexto própria
- apresentação única na primeira interação

### Mudanças

**a) Storage isolado por mentor (frontend, localStorage + Supabase espelho)**
- Novo helper `src/lib/mirrorly-mentor-threads.ts` com chave `mirrorly:thread:{userId}:{mentorSlug}` guardando:
  ```
  { messages: ChatMessage[], activeQuestion: string|null, introShown: boolean, updatedAt }
  ```
- API: `loadThread(mentor)`, `saveThread(mentor, patch)`, `appendMessage(mentor, msg)`, `markIntroShown(mentor)`, `clearThread(mentor)`.
- `respostas` no Supabase já tem coluna `mentor` → continua sendo a fonte de verdade do histórico longo. Thread local serve para hidratar o chat rapidamente.

**b) `src/routes/app.tsx`**
- Substituir `chatLog` global por leitura/escrita da thread do `primaryMentor` atual.
- `useEffect` que reage a mudança de `primaryMentor`: carrega thread daquele mentor (do localStorage + completa com últimas N respostas do Supabase filtradas por `mentor`).
- `switchActiveMentor` deixa de chamar `clearActiveQuestion`/`setHydrated(false)` global; passa a apenas trocar o thread ativo.
- Se `thread.introShown !== true` ao abrir um mentor (premium), disparar `mentorIntro(mentor)` (mensagem do assistente) ao invés de chamar webhook. Marcar `introShown=true`.

**c) Apresentações únicas por mentor**
- Novo arquivo `src/lib/mirrorly-mentor-intros.ts` com 12 entradas: `{ slug, greeting(userName), topics[], firstPrompt }`.
- Conteúdo curto, no tom de cada mentor (financeiro pragmático, vida social caloroso-confrontador, fé sereno-firme, etc.).
- Helper `buildIntroMessage(mentor, userName)` retorna a mensagem completa pronta.

**d) Compatibilidade com pergunta ativa atual**
- `mirrorly-active-question` passa a aceitar mentor scope: chaves `mirrorly:active-question:{mentorSlug}`. Manter fallback para chave antiga durante 1 release.

**e) Server-side**
- Não muda contrato dos 12 endpoints `mentor-*-v2`. Já recebem `mentor`/`mentorSlug` no payload. Apenas garantir que `saveRespostas` esteja gravando com o `mentor` correto (já está).

---

## PARTE 2 — Controle real de uso diário (Supabase)

### Hoje
- `mentor-access.server.ts` conta `respostas` do dia. Funciona, mas:
  - depende de `respostas` existir (frágil se falha o insert),
  - não dá contador para o frontend exibir,
  - sem registro de plano no momento da mensagem.

### Mudanças

**a) Nova tabela `daily_message_usage`**
```sql
create table public.daily_message_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default (now() at time zone 'utc')::date,
  plan text not null default 'free',
  messages_count int not null default 0,
  last_message_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);
alter table public.daily_message_usage enable row level security;
create policy "users read own usage" on public.daily_message_usage
  for select to authenticated using (auth.uid() = user_id);
-- writes apenas via service role (server fns) — sem policy de insert/update
```
+ função `increment_daily_usage(p_user_id uuid, p_plan text)` security definer que faz upsert atômico e devolve `(messages_count, plan)`.

**b) `mentor-access.server.ts` (refactor)**
- `checkDailyLimit(userId)` → lê plano + lê `messages_count` de hoje em `daily_message_usage`. Premium = ilimitado.
- Novo `recordMentorUsage(userId)` → chama `increment_daily_usage` e retorna `{ used, limit, plan }`.
- Cada um dos 12 endpoints `mentor-*-v2.ts`: antes da chamada OpenAI, `checkDailyLimit`; após sucesso, `recordMentorUsage`. Retorno do endpoint passa a incluir `usage: { used, limit, plan }` no JSON para o frontend exibir.

**c) Frontend**
- `app.tsx`: novo estado `usage { used, limit }`. Atualiza a cada resposta do webhook.
- Carga inicial: server fn `getDailyUsage` (criar em `src/lib/mentor-access.functions.ts`) chamada no mount.
- Componente pequeno no header (apenas para `!isPremium`):
  - `9/10 reflexões hoje` ou `Última reflexão de hoje · desbloqueie premium`.
- Reaproveita o drawer premium quando `used >= limit`.

---

## Implementação (ordem)

1. **Migração Supabase** (`daily_message_usage` + função `increment_daily_usage`) — pedir aprovação.
2. Após aprovada: refactor `mentor-access.server.ts` + criar `mentor-access.functions.ts`.
3. Patch nos 12 endpoints `mentor-*-v2.ts` (registrar uso + devolver `usage`).
4. Criar `mirrorly-mentor-threads.ts` e `mirrorly-mentor-intros.ts`.
5. Refactor `app.tsx` para usar threads por mentor + apresentação inicial + contador de uso.
6. Ajustar `mirrorly-active-question.ts` para scope por mentor (com fallback).
7. QA: trocar mentor preserva histórico; FREE bloqueia em 10; PREMIUM ilimitado; contador visível.

---

## Riscos / cuidados

- Não tocar em: consciousness engine, ranking SQL, perfis, onboarding (12 perguntas iniciais), anti-loop, prompts.
- Manter `respostas` como fonte de verdade do histórico longo — threads locais são cache.
- Sem rate limiting além do limite diário (regra do projeto).
- Migração inclui RLS apenas de SELECT — writes só via service role para evitar burla.
