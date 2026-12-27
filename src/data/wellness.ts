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

export function pickAffirmationForCheckIn(
  key: QuickCheckInOption['key'],
  seed = 0,
): string {
  const option =
    QUICK_CHECKIN_OPTIONS.find((item) => item.key === key) ?? QUICK_CHECKIN_OPTIONS[0];
  return option.affirmations[Math.abs(seed) % option.affirmations.length];
}
