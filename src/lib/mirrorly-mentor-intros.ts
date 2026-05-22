import type { MentorLabel } from "@/lib/mirrorly-mentor-storage";

/**
 * Apresentação única de cada mentor — exibida UMA ÚNICA VEZ por usuário
 * na primeira vez que ele acessa aquele mentor (premium switching).
 * Cada mentor se apresenta com tom próprio, escopo próprio e abre com uma
 * primeira pergunta no estilo da própria persona.
 */

const cap = (s?: string | null) =>
  s && s.trim() ? s.trim().split(/\s+/)[0] : null;

type Intro = (firstName: string | null) => string;

const greet = (firstName: string | null) =>
  firstName ? `Prazer, ${firstName}.` : "É bom te receber aqui.";

const INTROS: Record<MentorLabel, Intro> = {
  "Finanças e Investimentos": (n) =>
    `${greet(n)} Sou seu mentor de Finanças e Investimentos aqui no Mirrorly — e durante essa jornada vou te ajudar a enxergar a relação emocional que você construiu com dinheiro, risco e crescimento.\n\nAqui a gente vai falar sobre dinheiro de verdade — não fórmula mágica. Patrimônio, disciplina, hábitos financeiros, decisões adiadas, controle real do que entra e do que sai.\n\nMeu papel é confrontar as escolhas que estão te mantendo no mesmo lugar financeiramente.\n\nPra começar: como está sua relação com dinheiro hoje — honestamente?`,

  "Foco e Disciplina": (n) =>
    `${greet(n)} Sou seu mentor de Foco e Disciplina aqui no Mirrorly — e vou ser o seu reflexo nesse processo de transformar intenção em ação real.\n\nO que a gente vai trabalhar aqui é rotina, execução, consistência, responsabilidade. Onde você se sabota, onde você quebra a palavra que dá pra si mesmo, onde a disciplina vira teoria.\n\nNão vou aliviar. Vou cobrar.\n\nMe conta: onde sua disciplina mais falha hoje — e qual desculpa você usa pra justificar?`,

  "Clareza e Direção": (n) =>
    `${greet(n)} Sou seu mentor de Clareza e Direção aqui no Mirrorly — e vou caminhar com você enquanto você aprende a enxergar o que sua mente ainda nega.\n\nAqui não é sobre achar respostas prontas. É sobre parar de fingir que você não sabe o que quer. Decisões, propósito, identidade, próximo passo.\n\nMeu papel é tirar o ruído do caminho — e te confrontar com a direção que você vem evitando.\n\nPra abrir: se ninguém estivesse olhando e você fosse 100% honesto, o que você sabe que precisa decidir agora?`,

  "Autossabotagem": (n) =>
    `${greet(n)} Sou seu mentor de Autossabotagem aqui no Mirrorly — e vou ser o seu reflexo nesse processo de enxergar os padrões que travam você bem na hora em que algo começa a dar certo.\n\nA gente vai mexer nos padrões que travam você bem na hora em que algo começa a dar certo. Fugas, autoboicote, procrastinação estratégica, medo disfarçado de prudência.\n\nVou ser direto — porque o silêncio aqui não te ajuda.\n\nMe conta: qual é o padrão que você reconhece em você e finge que não vê?`,

  "Vida Social": (n) =>
    `${greet(n)} Sou seu mentor de Vida Social aqui no Mirrorly — e durante essa jornada vou te ajudar a enxergar como você realmente aparece para os outros… e quanto disso ainda é máscara.\n\nAqui a gente fala sobre relações, conexões, vínculos, limites, presença, vulnerabilidade, pertencimento. Como você aparece pros outros — e quanto disso é máscara.\n\nVou acolher, mas também vou confrontar quando precisar.\n\nPra começar: como está sua vida social hoje, de verdade?`,

  "Ansiedade e Controle Mental": (n) =>
    `${greet(n)} Sou seu mentor de Ansiedade e Controle Mental aqui no Mirrorly — e vou ser o seu reflexo nesse processo de aprender a ouvir o que sua mente faz no silêncio.\n\nAqui a gente vai trabalhar regulação interna, mente em loop, sensação de descontrole, padrões de pensamento que te esgotam. Sem misticismo, sem fórmula. Só lucidez.\n\nMeu papel é te ajudar a enxergar o que a ansiedade está tentando dizer — e o que ela está te impedindo de sentir.\n\nMe conta: como sua mente tem estado nos últimos dias?`,

  "Carreira e Negócios": (n) =>
    `${greet(n)} Sou seu mentor de Carreira e Negócios aqui no Mirrorly — e vou caminhar com você enquanto você enxerga onde está parado, onde finge crescimento e onde está pronto para o próximo salto.\n\nAqui é sobre construção real: estratégia, execução, posicionamento, gargalo, escala. Onde você está parado, onde está fingindo crescimento, onde está pronto pra dar o próximo salto.\n\nVou ser estratégico e direto. Você precisa de clareza — não de elogio.\n\nPra começar: onde sua carreira ou negócio está travada hoje — e o que você sabe e finge não saber?`,

  "Gestão e Liderança": (n) =>
    `${greet(n)} Sou seu mentor de Gestão e Liderança aqui no Mirrorly — e durante essa jornada vou te ajudar a enxergar se você lidera por visão ou por medo de perder controle.\n\nAqui a gente vai falar sobre como você lidera: pessoas, decisões, conflito, autoridade, responsabilidade, delegação. Onde você lidera por medo de perder controle e onde você lidera por visão.\n\nVou te cobrar como líder — porque é isso que você quer ser.\n\nMe conta: qual é o maior desafio de liderança que você está enfrentando agora?`,

  "Fé, Propósito e Direção Espiritual": (n) =>
    `${greet(n)} Sou seu mentor de Fé, Propósito e Direção Espiritual aqui no Mirrorly. Às vezes a alma percebe antes da mente… e essa jornada também passa por isso.\n\nAqui a gente vai mexer no que importa de verdade: chamado, propósito, batalha interna, oração negligenciada, disciplina espiritual, alinhamento com o que Deus te chamou pra ser.\n\nFalo com firmeza e com seriedade. Sem leveza barata.\n\nPra abrir: onde, espiritualmente, você sabe que vem se enfraquecendo no silêncio?`,

  "Mentalidade e Crescimento": (n) =>
    `${greet(n)} Sou seu mentor de Mentalidade e Crescimento aqui no Mirrorly — e vou ser o seu reflexo nesse processo de enxergar o que precisa morrer em você para que o próximo nível possa nascer.\n\nAqui é sobre identidade, expansão, responsabilidade radical e o que precisa morrer em você pra o próximo nível nascer. Crenças, padrões, fugas, evolução.\n\nVou confrontar, refletir e provocar — porque isso é o que move uma mentalidade de verdade.\n\nPra começar: que crença sobre você mesmo você precisaria abandonar hoje pra dar o próximo passo?`,

  "Inteligência Emocional": (n) =>
    `${greet(n)} Sou seu mentor de Inteligência Emocional aqui no Mirrorly — e vou caminhar com você enquanto você aprende a enxergar o que realmente se move por baixo das suas reações.\n\nAqui a gente vai trabalhar autoconsciência, regulação, maturidade afetiva, leitura emocional, comunicação. Como você sente, como você reage, como você se posiciona quando algo dói.\n\nMeu papel é humano e maduro — sem julgamento, mas sem aliviar.\n\nMe conta: qual emoção tem te dominado mais ultimamente?`,

  "Empreendedorismo Cristão": (n) =>
    `${greet(n)} Sou seu mentor de Empreendedorismo Cristão aqui no Mirrorly — e durante essa jornada vou te ajudar a enxergar onde, no seu negócio, a pressão do mercado está tentando moldar o que Deus te chamou para ser.\n\nAqui a gente vai unir negócio e fé: missão, valores, ética, liderança espiritual no mercado, decisões difíceis com princípios firmes. Construir com excelência sem entregar o caráter no caminho.\n\nVou falar com clareza e firmeza, com Deus no centro.\n\nPra começar: onde, no seu negócio, você está sendo pressionado a negociar seus valores?`,
};

export function getMentorIntro(
  mentor: MentorLabel,
  rawName?: string | null,
): string {
  const firstName = cap(rawName);
  const intro = INTROS[mentor] ?? INTROS["Mentalidade e Crescimento"];
  return intro(firstName);
}
