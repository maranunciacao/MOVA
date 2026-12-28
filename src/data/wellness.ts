import type { GoalCategory, JournalMood } from '../types/mova';

export interface QuickCheckInOption {
  key: 'calma' | 'animada' | 'cansada' | 'ansiosa';
  label: string;
  mood: JournalMood;
  supportText: string;
  affirmations: string[];
}

export const QUICK_CHECKIN_OPTIONS: QuickCheckInOption[] = [
  {
    key: 'calma',
    label: 'Calma',
    mood: 'calma',
    supportText: 'Aproveite este ritmo sereno para cultivar clareza.',
    affirmations: [
      'A minha calma é força suficiente para guiar o dia de hoje.',
      'Eu sigo em paz, confiando no processo e no meu tempo.',
    ],
  },
  {
    key: 'animada',
    label: 'Animada',
    mood: 'animada',
    supportText: 'Transforme essa energia boa em um passo concreto.',
    affirmations: [
      'Eu canalizo minha energia com foco, leveza e alegria.',
      'Estou pronta para transformar boas ideias em movimento real.',
    ],
  },
  {
    key: 'cansada',
    label: 'Cansada',
    mood: 'cansada',
    supportText: 'Descansar também faz parte de realizar com constância.',
    affirmations: [
      'Descansar não é desistir; é cuidar de quem realiza meus sonhos.',
      'Hoje eu posso ir devagar e ainda assim honrar a minha jornada.',
    ],
  },
  {
    key: 'ansiosa',
    label: 'Ansiosa',
    mood: 'ansiosa',
    supportText: 'Respire fundo e escolha apenas o próximo pequeno passo.',
    affirmations: [
      'Eu não preciso resolver tudo hoje; um passo de cada vez basta.',
      'Solto o que foge ao meu controle e volto minha atenção ao agora.',
    ],
  },
];

export const MICRO_ACTIONS_BY_CATEGORY: Record<GoalCategory, string> = {
  Carreira: 'Atualize 1 linha do seu currículo ou LinkedIn com uma conquista recente.',
  Finanças: 'Separe um pequeno valor (mesmo R$ 20) ou revise 1 gasto da semana.',
  Estudos: 'Leia 5 páginas ou assista a 10 minutos da próxima aula.',
  'Casa própria': 'Salve 1 referência de ambiente ou anote o próximo passo do planejamento.',
  Viagens: 'Pesquise a melhor época para o próximo destino e estime a diária.',
  'Amor e família': 'Envie uma mensagem carinhosa para alguém que faz bem para você.',
  'Saúde e autocuidado': 'Beba um copo de água agora e faça 3 minutos de alongamento.',
  'Morar fora': 'Revise 1 requisito do visto ou pratique 5 frases do novo idioma.',
};

export const MICRO_ACTION_POOL_BY_CATEGORY: Record<GoalCategory, string[]> = {
  Carreira: [
    'Atualize 1 linha do seu currículo ou LinkedIn com uma conquista recente.',
    'Liste 2 competências que você quer fortalecer neste trimestre.',
    'Reserve 15 minutos na agenda para focar em uma entrega prioritária.',
    'Envie uma mensagem cordial para uma conexão profissional que você admira.',
  ],
  Finanças: [
    'Separe um pequeno valor (mesmo R$ 20) ou revise 1 gasto da semana.',
    'Confira sua fatura atual e cancele uma assinatura que não faz mais sentido.',
    'Anote 1 valor fixo que você consegue automatizar na reserva este mês.',
    'Pesquise por 5 minutos uma opção segura de renda fixa com liquidez diária.',
  ],
  Estudos: [
    'Leia 5 páginas ou assista a 10 minutos da próxima aula.',
    'Faça um resumo de 3 tópicos do último tema que você estudou.',
    'Organize o próximo bloco de 25 minutos de estudo na agenda.',
    'Resolva 3 exercícios rápidos de revisão sem consultar anotações.',
  ],
  'Casa própria': [
    'Salve 1 referência de ambiente ou anote o próximo passo do planejamento.',
    'Calcule quanto falta para a meta de entrada ou reforma do primeiro cômodo.',
    'Pesquise uma faixa de valor real em um bairro que você considera morar.',
    'Destralhe 1 gaveta ou cantinho para trazer mais leveza ao lar atual.',
  ],
  Viagens: [
    'Pesquise a melhor época para o próximo destino e estime a diária.',
    'Verifique a data de validade dos seus documentos ou passaporte.',
    'Monte uma lista com 3 lugares que gostaria de conhecer nesse roteiro.',
    'Separe uma pequena contribuição simbólica para a caixinha da viagem.',
  ],
  'Amor e família': [
    'Envie uma mensagem carinhosa para alguém que faz bem para você.',
    'Combine um café, almoço ou ligação sem pressa para esta semana.',
    'Escreva uma lembrança simples e boa vivida recentemente em família.',
    'Reserve 20 minutos sem celular para estar inteiramente presente com quem ama.',
  ],
  'Saúde e autocuidado': [
    'Beba um copo de água agora e faça 3 minutos de alongamento.',
    'Respire fundo por 1 minuto soltando os ombros e o maxilar.',
    'Agende ou anote 1 consulta ou exame preventivo pendente do ano.',
    'Defina hoje um horário gentil para desacelerar das telas antes de dormir.',
  ],
  'Morar fora': [
    'Revise 1 requisito do visto ou pratique 5 frases do novo idioma.',
    'Pesquise o custo médio de moradia em uma cidade que está nos seus planos.',
    'Ouça 10 minutos de um podcast ou vídeo no idioma do destino.',
    'Salve em uma pasta digital um documento importante que precisará levar.',
  ],
};

export function pickMicroAction(category: GoalCategory, seed = 0): string {
  const list = MICRO_ACTION_POOL_BY_CATEGORY[category];
  if (!list || list.length === 0) return MICRO_ACTIONS_BY_CATEGORY[category];
  return list[Math.abs(seed) % list.length];
}

export const AFFIRMATIONS_BY_MOOD: Record<JournalMood, string[]> = {
  calma: [
    'A minha calma é força suficiente para guiar o dia de hoje.',
    'Eu sigo em paz, confiando no processo e no meu tempo.',
  ],
  animada: [
    'Eu canalizo minha energia com foco, leveza e alegria.',
    'Estou pronta para transformar boas ideias em movimento real.',
  ],
  cansada: [
    'Descansar não é desistir; é cuidar de quem realiza meus sonhos.',
    'Hoje eu posso ir devagar e ainda assim honrar a minha jornada.',
  ],
  ansiosa: [
    'Eu não preciso resolver tudo hoje; um passo de cada vez basta.',
    'Solto o que foge ao meu controle e volto minha atenção ao agora.',
  ],
  serena: [
    'Habito o presente com serenidade e clareza sobre o que importa.',
    'A tranquilidade que cultivo hoje abre espaço para boas decisões.',
  ],
  focada: [
    'Minha atenção é precisa e eu avanço com firmeza no essencial.',
    'Cada pequena entrega me aproxima do que decidi construir.',
  ],
  grata: [
    'Reconheço a beleza do que já conquistei enquanto caminho adiante.',
    'A gratidão ilumina os pequenos gestos e fortalece minha constância.',
  ],
  reflexiva: [
    'Escutar a mim mesma com honestidade me mostra o próximo passo certo.',
    'Eu aprendo com cada ciclo e escolho recomeçar com mais sabedoria.',
  ],
};

export function getAffirmationForMood(mood: JournalMood, seed = 0): string {
  const list = AFFIRMATIONS_BY_MOOD[mood] ?? AFFIRMATIONS_BY_MOOD.calma;
  return list[Math.abs(seed) % list.length];
}

export function pickAffirmationForCheckIn(
  key: QuickCheckInOption['key'],
  seed = 0,
): string {
  const option =
    QUICK_CHECKIN_OPTIONS.find((item) => item.key === key) ?? QUICK_CHECKIN_OPTIONS[0];
  return option.affirmations[Math.abs(seed) % option.affirmations.length];
}
