import type { BoardItemFrame, BoardItemType, GoalCategory } from '../types/mova';

export type CuratedFilterKey =
  | 'Todas'
  | 'Viagens'
  | 'Carreira'
  | 'Finanças'
  | 'Estudo'
  | 'Casa própria'
  | 'Saúde'
  | 'Amor e família'
  | 'Morar fora';

export interface CuratedFilterOption {
  key: CuratedFilterKey;
  label: string;
  goalCategory?: GoalCategory;
}

export const CURATED_FILTER_OPTIONS: CuratedFilterOption[] = [
  { key: 'Todas', label: 'Todas' },
  { key: 'Viagens', label: 'Viagens', goalCategory: 'Viagens' },
  { key: 'Carreira', label: 'Carreira', goalCategory: 'Carreira' },
  { key: 'Finanças', label: 'Finanças', goalCategory: 'Finanças' },
  { key: 'Estudo', label: 'Estudo', goalCategory: 'Estudos' },
  { key: 'Casa própria', label: 'Casa própria', goalCategory: 'Casa própria' },
  { key: 'Saúde', label: 'Saúde', goalCategory: 'Saúde e autocuidado' },
  { key: 'Amor e família', label: 'Amor e família', goalCategory: 'Amor e família' },
  { key: 'Morar fora', label: 'Morar fora', goalCategory: 'Morar fora' },
];

export interface CuratedLibraryItem {
  id: string;
  type: BoardItemType;
  frame?: BoardItemFrame;
  category: GoalCategory;
  filterKey: Exclude<CuratedFilterKey, 'Todas'>;
  title: string;
  content: string;
  intentionTag: string;
  keywords: string[];
  photoUrl: string;
  fallbackUrl: string;
  aiPrompt: string;
  isSensitive?: boolean;
  /** Alias mantido para compatibilidade com componentes legados e exportação */
  image_url: string;
  card_bg: string;
}

/** 48 fotografias editoriais 35mm únicas — zero repetição em toda a biblioteca */
const PHOTOS = {
  // Viagens (6 únicas)
  viaEiffel: '/src/assets/images/photo_paris_eiffel_1798404370122.jpg',
  viaLondon: '/src/assets/images/photo_london_bigben_1798404369461.jpg',
  viaThailand: '/src/assets/images/photo_thailand_temple_1798404370811.jpg',
  viaAviao: '/src/assets/images/photo_airplane_window_1798404370092.jpg',
  viaTrem: '/src/assets/images/photo_scenic_train_1798404371085.jpg',
  viaMalas: '/src/assets/images/mova_via_malas_checklist_1798405725219.jpg',

  // Carreira (6 únicas)
  carPromocao: '/src/assets/images/photo_career_leadership_1798404371742.jpg',
  carCargo: '/src/assets/images/mova_car_new_role_1798404994601.jpg',
  carEspec: '/src/assets/images/photo_career_specialization_1798404372191.jpg',
  carLinkedin: '/src/assets/images/photo_career_laptop_1798404372021.jpg',
  carMesa: '/src/assets/images/mova_home_office_1798461751930.jpg',
  carLideranca: '/src/assets/images/mova_car_stage_1798404993641.jpg',

  // Finanças (7 únicas)
  finCartao: '/src/assets/images/mova_fin_credit_cards_1798405947802.jpg',
  finSerasa: '/src/assets/images/mova_fin_clean_1798404995069.jpg',
  finInvest: '/src/assets/images/mova_fin_invest_chart_clean_1798406116972.jpg',
  finDinheiro: '/src/assets/images/goal_finance_editorial_1798400248958.jpg',
  finDolar: '/src/assets/images/mova_fin_dollar_bills_1798405880091.jpg',
  finPlanejamento: '/src/assets/images/photo_finance_planning_1798404383562.jpg',
  finCarroChaves: '/src/assets/images/mova_fin_carro_chaves_1798461464345.jpg',

  // Estudo (5 únicas)
  estDiploma: '/src/assets/images/mova_est_diploma_1798404996782.jpg',
  estUniversidade: '/src/assets/images/photo_study_university_1798404383744.jpg',
  estCertificado: '/src/assets/images/mova_est_cert_1798405007828.jpg',
  estConcurso: '/src/assets/images/mova_est_exam_1798405009901.jpg',
  estBiblioteca: '/src/assets/images/mova_est_livros_1798406226122.jpg',

  // Casa própria (6 únicas)
  casPraia: '/src/assets/images/photo_house_beach_pool_1798404385199.jpg',
  casMcmv: '/src/assets/images/mova_cas_entrega_chaves_clean_1798406359877.jpg',
  casApartamento: '/src/assets/images/inspo_casa_propria_1798401679162.jpg',
  casSobrado: '/src/assets/images/mova_cas_sobrado_1798405008754.jpg',
  casPiscina: '/src/assets/images/mova_cas_pool_1798405009409.jpg',
  casChaves: '/src/assets/images/photo_house_keys_1798404385062.jpg',

  // Saúde (8 únicas)
  sauAcademia: '/src/assets/images/mova_sau_academia_1798406446372.jpg',
  sauFitness: '/src/assets/images/mova_sau_fitness_1798405009649.jpg',
  sauEstetica: '/src/assets/images/inspo_autocuidado_1798401679001.jpg',
  sauManicure: '/src/assets/images/mova_sau_manicure_1798405011548.jpg',
  sauDentista: '/src/assets/images/mova_sau_dentista_1798406546862.jpg',
  sauConsulta: '/src/assets/images/mova_sau_consulta_1798406547643.jpg',
  sauGineco: '/src/assets/images/mova_sau_gineco_1798405023982.jpg',
  sauMamo: '/src/assets/images/mova_sau_mamo_1798406547448.jpg',

  // Amor e família (6 únicas)
  amoFilhos: '/src/assets/images/inspo_amor_familia_1798401681008.jpg',
  amoReconciliacao: '/src/assets/images/mova_amo_bridge_1798405025250.jpg',
  amoNovoAmor: '/src/assets/images/mova_amo_newlove_1798405025466.jpg',
  amoDivorcio: '/src/assets/images/vision_board_hero_1798400247999.jpg',
  amoCasamento: '/src/assets/images/photo_love_wedding_baby_1798404385535.jpg',
  amoBebe: '/src/assets/images/mova_amo_baby_1798405025284.jpg',

  // Morar fora (4 únicas)
  extPassaporte: '/src/assets/images/photo_abroad_passport_1798404386351.jpg',
  extAviao: '/src/assets/images/mova_ext_flight_1798405026633.jpg',
  extVisto: '/src/assets/images/mova_ext_visa_1798405025562.jpg',
  extImigracao: '/src/assets/images/inspo_morar_fora_1798401679009.jpg',
} as const;

type CuratedSeed = Omit<CuratedLibraryItem, 'image_url'>;

function buildItems(seeds: CuratedSeed[]): CuratedLibraryItem[] {
  return seeds.map((item) => ({
    ...item,
    image_url: item.photoUrl,
  }));
}

export const CURATED_LIBRARY: CuratedLibraryItem[] = buildItems([
  /* 1. Viagens */
  {
    id: 'cur_via_eiffel',
    type: 'image',
    frame: 'polaroid',
    category: 'Viagens',
    filterKey: 'Viagens',
    title: 'Torre Eiffel',
    content: 'Manhã de café e caminhada leve em Paris.',
    intentionTag: 'Experiência',
    keywords: ['paris', 'frança', 'europa', 'torre eiffel', 'viagem', 'internacional'],
    photoUrl: PHOTOS.viaEiffel,
    fallbackUrl: PHOTOS.viaMalas,
    aiPrompt:
      'Editorial 35mm film photograph of the Eiffel Tower seen from a sunlit Parisian balcony with morning coffee, warm muted sand and blush tones, natural daylight, Kinfolk magazine aesthetic, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_via_london',
    type: 'image',
    frame: 'polaroid',
    category: 'Viagens',
    filterKey: 'Viagens',
    title: 'Londres e Big Ben',
    content: 'Parques, livrarias e cafés pelo Reino Unido.',
    intentionTag: 'Descoberta',
    keywords: ['londres', 'big ben', 'inglaterra', 'reino unido', 'europa', 'viagem'],
    photoUrl: PHOTOS.viaLondon,
    fallbackUrl: PHOTOS.viaMalas,
    aiPrompt:
      'Editorial 35mm film photograph of Big Ben and Westminster bridge in soft golden hour mist, warm neutral tones, subtle film grain, peaceful morning atmosphere, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_via_thailand',
    type: 'image',
    frame: 'polaroid',
    category: 'Viagens',
    filterKey: 'Viagens',
    title: 'Tailândia e praias',
    content: 'Águas claras, templos e dias sem pressa.',
    intentionTag: 'Expansão',
    keywords: ['tailândia', 'ásia', 'praia', 'templo', 'mar', 'viagem'],
    photoUrl: PHOTOS.viaThailand,
    fallbackUrl: PHOTOS.viaMalas,
    aiPrompt:
      'Editorial 35mm travel photograph of serene Thailand coast with soft turquoise sea, limestone cliffs and wooden longtail boat at warm sunrise, natural light, Kinfolk palette, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_via_aviao',
    type: 'image',
    frame: 'polaroid',
    category: 'Viagens',
    filterKey: 'Viagens',
    title: 'Próximo voo',
    content: 'Decolar para destinos com leveza e plano.',
    intentionTag: 'Liberdade',
    keywords: ['avião', 'voo', 'passagem', 'aeroporto', 'viagem'],
    photoUrl: PHOTOS.viaAviao,
    fallbackUrl: PHOTOS.viaMalas,
    aiPrompt:
      'Editorial 35mm photograph looking out an airplane window above soft blush and golden hour clouds, serene sense of freedom and new journey, warm neutral film grain, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_via_trem',
    type: 'image',
    frame: 'polaroid',
    category: 'Viagens',
    filterKey: 'Viagens',
    title: 'Trem panorâmico',
    content: 'Montanhas e paisagens no meu próprio ritmo.',
    intentionTag: 'Presença',
    keywords: ['trem', 'panorâmico', 'europa', 'suíça', 'paisagem', 'roteiro'],
    photoUrl: PHOTOS.viaTrem,
    fallbackUrl: PHOTOS.viaMalas,
    aiPrompt:
      'Editorial 35mm photograph from inside a scenic European panoramic train overlooking misty mountains and calm valley at golden morning light, warm tones, linen aesthetic, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_via_malas',
    type: 'image',
    frame: 'polaroid',
    category: 'Viagens',
    filterKey: 'Viagens',
    title: 'Roteiros e malas',
    content: 'Planejar paradas e abrir espaço ao novo.',
    intentionTag: 'Planejamento',
    keywords: ['roteiro', 'mala', 'malas', 'checklist', 'bagagem', 'planejamento', 'viagem'],
    photoUrl: PHOTOS.viaMalas,
    fallbackUrl: PHOTOS.extImigracao,
    aiPrompt:
      'Editorial overhead 35mm film photograph of two minimalist beige and cream travel suitcases on a linen rug beside an open paper travel checklist notebook, brass pen, leather passport holder, folded knitwear and sunglasses, soft morning light',
    card_bg: '#FFFFFF',
  },

  /* 2. Carreira */
  {
    id: 'cur_car_promocao',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    filterKey: 'Carreira',
    title: 'Promoção',
    content: 'Reconhecimento real pela minha entrega.',
    intentionTag: 'Crescimento',
    keywords: ['promoção', 'salário', 'subir de cargo', 'reconhecimento', 'carreira'],
    photoUrl: PHOTOS.carPromocao,
    fallbackUrl: PHOTOS.carMesa,
    aiPrompt:
      'Editorial 35mm photograph of a confident woman leading a calm modern creative team meeting in a sunlit studio with warm wood and beige walls, natural daylight, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_car_cargo',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    filterKey: 'Carreira',
    title: 'Cargo novo',
    content: 'Novo desafio alinhado aos meus valores.',
    intentionTag: 'Conquista',
    keywords: ['cargo novo', 'emprego', 'vaga', 'transição', 'trabalho'],
    photoUrl: PHOTOS.carCargo,
    fallbackUrl: PHOTOS.carMesa,
    aiPrompt:
      'Editorial 35mm film photograph of a calm sunlit minimalist executive office corner with a warm cognac leather tote bag resting on a pale oak chair beside a sleek ceramic vase with white branches, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_car_espec',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    filterKey: 'Carreira',
    title: 'Pós e certificações',
    content: 'Aprofundar saberes e ampliar escolhas.',
    intentionTag: 'Maestria',
    keywords: ['especialização', 'especializações', 'pós', 'certificações', 'mba', 'curso'],
    photoUrl: PHOTOS.carEspec,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Editorial 35mm still life photograph of stacked hardcover business and design books, open cream paper planner and brass pen beside warm ceramic cup on oak table, soft morning light, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_car_linkedin',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    filterKey: 'Carreira',
    title: 'LinkedIn',
    content: 'Presença profissional e boas conexões.',
    intentionTag: 'Visibilidade',
    keywords: ['linkedin', 'networking', 'perfil', 'oportunidades', 'marca pessoal'],
    photoUrl: PHOTOS.carLinkedin,
    fallbackUrl: PHOTOS.carMesa,
    aiPrompt:
      'Editorial 35mm lifestyle photograph of hands resting near a sleek laptop on a warm minimalist wooden cafe table with linen notebook and latte, soft diffused daylight, no text or logos',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_car_mesa',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    filterKey: 'Carreira',
    title: 'Mesa de trabalho',
    content: 'Ambiente sereno para criar com foco.',
    intentionTag: 'Foco',
    keywords: ['mesa', 'home office', 'escritório', 'produtividade', 'trabalho'],
    photoUrl: PHOTOS.carMesa,
    fallbackUrl: PHOTOS.carCargo,
    aiPrompt:
      'Minimalist home office desk photographed on 35mm film, warm sand walls, natural oak desk, ceramic vase with eucalyptus and soft morning window light, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_car_lideranca',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    filterKey: 'Carreira',
    title: 'Liderança em pauta',
    content: 'Comunicar ideias com firmeza e empatia.',
    intentionTag: 'Liderança',
    keywords: ['apresentação', 'liderança', 'palestra', 'falar em público', 'gestão'],
    photoUrl: PHOTOS.carLideranca,
    fallbackUrl: PHOTOS.carPromocao,
    aiPrompt:
      'Editorial 35mm film photograph of a calm modern sunlit design auditorium stage with a minimal wooden podium and soft warm beige linen chairs in golden natural light, no text',
    card_bg: '#FFFFFF',
  },

  /* 3. Finanças */
  {
    id: 'cur_fin_cartao',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Cartão sob controle',
    content: 'Uso consciente e fatura em equilíbrio.',
    intentionTag: 'Equilíbrio',
    keywords: ['cartão', 'cartão de crédito', 'fatura', 'limite', 'controle', 'gastos'],
    photoUrl: PHOTOS.finCartao,
    fallbackUrl: PHOTOS.finPlanejamento,
    aiPrompt:
      'Editorial overhead 35mm film photograph of three minimalist unbranded matte credit cards in champagne, dusty rose and charcoal with gold chips fanned on warm travertine stone beside a taupe leather cardholder and espresso cup, no text or numbers',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_fin_serasa',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Nome limpo e paz',
    content: 'Contas quitadas e crédito restaurado.',
    intentionTag: 'Alívio',
    keywords: ['serasa', 'nome limpo', 'dívidas', 'quitar', 'score', 'cpf'],
    photoUrl: PHOTOS.finSerasa,
    fallbackUrl: PHOTOS.finPlanejamento,
    aiPrompt:
      'Serene 35mm editorial still life photograph of a neatly closed warm cream linen folder tied with soft cotton twine beside chamomile tea and olive branch on sunlit sand stone table, no text',
    isSensitive: true,
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_fin_invest',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Primeiros aportes',
    content: 'Tesouro, CDB e ETFs para o meu futuro.',
    intentionTag: 'Prosperidade',
    keywords: ['investimentos', 'investir', 'aportes', 'tesouro', 'cdb', 'etf', 'renda fixa'],
    photoUrl: PHOTOS.finInvest,
    fallbackUrl: PHOTOS.finPlanejamento,
    aiPrompt:
      'Editorial 35mm film photograph of a serene minimalist desk setup with a sleek open tablet displaying a clean text-free upward financial growth bar chart and ascending curved arrow in muted dusty rose, warm taupe and soft sage tones on cream white screen, resting on honed travertine stone and pale oak desk beside a cream linen notebook, brass pen, ceramic espresso cup and eucalyptus branch, natural golden morning window light, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_fin_dinheiro',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Fluxo financeiro',
    content: 'Abundância construída com boas escolhas.',
    intentionTag: 'Abundância',
    keywords: ['dinheiro', 'cédulas', 'renda extra', 'poupança', 'economia'],
    photoUrl: PHOTOS.finDinheiro,
    fallbackUrl: PHOTOS.finPlanejamento,
    aiPrompt:
      'Warm minimalist 35mm still life of neutral leather wallet, glass vase with white ranunculus and neatly organized linen planner on warm beige stone table, soft natural daylight, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_fin_dolar',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Reserva em dólar',
    content: 'Moeda forte para viajar ou diversificar.',
    intentionTag: 'Liberdade',
    keywords: ['dólar', 'euro', 'câmbio', 'moeda forte', 'viagem', 'investimento'],
    photoUrl: PHOTOS.finDolar,
    fallbackUrl: PHOTOS.finPlanejamento,
    aiPrompt:
      'Editorial 35mm film still life photograph of neatly fanned US dollar banknotes on a warm travertine stone surface beside a taupe leather travel wallet, brass clip and morning coffee cup, soft window light, Kinfolk aesthetic',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_fin_planejamento',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Orçamento mensal',
    content: 'Plano simples e reserva de emergência.',
    intentionTag: 'Clareza',
    keywords: ['planejamento financeiro', 'orçamento', 'reserva de emergência', 'planilha', 'finanças'],
    photoUrl: PHOTOS.finPlanejamento,
    fallbackUrl: PHOTOS.finDinheiro,
    aiPrompt:
      'Overhead 35mm editorial photo of calm monthly planning setup with cream linen journal, fountain pen, matte calculator and ceramic coffee cup on sunlit oak table, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_fin_carro_chaves',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Conquista do carro',
    content: 'Chaves na mão, orçamento leve e autonomia.',
    intentionTag: 'Conquista',
    keywords: [
      'carro',
      'automóvel',
      'chaves',
      'compra de carro',
      'compra de automóvel',
      'veículo',
      'conquista',
      'finanças',
    ],
    photoUrl: PHOTOS.finCarroChaves,
    fallbackUrl: PHOTOS.finPlanejamento,
    aiPrompt:
      'Editorial 35mm film photograph of a woman hands holding a minimalist car key fob with a blank dusty rose leather tag in golden morning sunlight, softly blurred pearl cream SUV behind, no license plate, no logo, no text',
    card_bg: '#FAF7F4',
  },

  /* 4. Estudo */
  {
    id: 'cur_est_diploma',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Diploma',
    content: 'Celebrar o fim de um ciclo de estudo.',
    intentionTag: 'Realização',
    keywords: ['diploma', 'formatura', 'graduação', 'faculdade', 'conclusão'],
    photoUrl: PHOTOS.estDiploma,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Editorial 35mm film photograph of a rolled cream cotton paper scroll tied gently with a dusty rose silk ribbon beside white ranunculus flowers on a warm sunlit oak table, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_est_universidade',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Universidade',
    content: 'Entrar na instituição dos meus sonhos.',
    intentionTag: 'Ambição',
    keywords: ['universidade', 'faculdade', 'mestrado', 'doutorado', 'campus', 'aprovação'],
    photoUrl: PHOTOS.estUniversidade,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Classic European university library corridor and sunlit campus facade shot on 35mm film, warm sand stone, soft natural shadows, quiet scholarly mood, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_est_certificado',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Certificado',
    content: 'Novas qualificações no meu ritmo.',
    intentionTag: 'Evolução',
    keywords: ['certificado', 'certificação', 'curso', 'idioma', 'inglês'],
    photoUrl: PHOTOS.estCertificado,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Editorial 35mm still life photograph of a cream linen certificate folder with a warm muted dusty rose wax seal, antique brass fountain pen and sprig of dried lavender on a sunlit pale oak desk, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_est_concurso',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Aprovação no edital',
    content: 'Constância e revisões rumo à posse.',
    intentionTag: 'Disciplina',
    keywords: ['concurso', 'concurso público', 'edital', 'aprovação', 'posse', 'exame', 'residência'],
    photoUrl: PHOTOS.estConcurso,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Editorial 35mm photograph of a quiet focused study corner with a minimalist round analog desk clock, neatly stacked linen hardcover textbooks, warm ceramic coffee mug and brass desk lamp, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_est_biblioteca',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Biblioteca e livros',
    content: 'Leitura diária que nutre a minha mente.',
    intentionTag: 'Constância',
    keywords: ['cadernos', 'biblioteca', 'livros', 'leitura', 'estudar', 'rotina'],
    photoUrl: PHOTOS.estBiblioteca,
    fallbackUrl: PHOTOS.estUniversidade,
    aiPrompt:
      'Editorial 35mm film photograph clearly focused on a serene stack of linen-bound hardcover books beside an open book, brass bookmark and ceramic tea cup on a warm pale oak table in front of a wooden bookshelf filled with soft neutral books in cream, sand, dusty rose and taupe spines, natural golden afternoon window light, no readable text',
    card_bg: '#FFFFFF',
  },

  /* 5. Casa própria */
  {
    id: 'cur_cas_praia',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    filterKey: 'Casa própria',
    title: 'Casa na praia',
    content: 'Refúgio arejado perto do mar e paz.',
    intentionTag: 'Refúgio',
    keywords: ['casa na praia', 'praia', 'litoral', 'mar', 'veraneio'],
    photoUrl: PHOTOS.casPraia,
    fallbackUrl: PHOTOS.casApartamento,
    aiPrompt:
      'Architectural 35mm photograph of a sunlit coastal Mediterranean-style home terrace with linen loungers, calm turquoise pool and sea breeze curtains, warm sand tones, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_cas_mcmv',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    filterKey: 'Casa própria',
    title: 'Primeiro imóvel',
    content: 'Financiamento planejado com segurança.',
    intentionTag: 'Conquista',
    keywords: ['minha casa minha vida', 'mcmv', 'financiamento', 'fgts', 'entrada', 'primeiro imóvel'],
    photoUrl: PHOTOS.casMcmv,
    fallbackUrl: PHOTOS.casApartamento,
    aiPrompt:
      'Editorial 35mm film photograph of a warm joyful key handover moment for a first home, handing brass apartment keys with a plain smooth dusty-rose leather keychain fob into an open hand inside a sunlit empty new apartment with cream plaster walls, pale oak wood floor, sheer linen curtains and moving boxes softly out of focus, natural golden morning light, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_cas_apartamento',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    filterKey: 'Casa própria',
    title: 'Apartamento',
    content: 'Luz natural e a minha identidade.',
    intentionTag: 'Estabilidade',
    keywords: ['apartamento', 'apê', 'moradia', 'imóvel', 'planta'],
    photoUrl: PHOTOS.casApartamento,
    fallbackUrl: PHOTOS.casChaves,
    aiPrompt:
      'Sunlit minimalist apartment living room photographed on 35mm film, cream linen sofa, soft sheer curtains, warm oak flooring and botanical branch in clay vase, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_cas_sobrado',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    filterKey: 'Casa própria',
    title: 'Sobrado amplo',
    content: 'Conforto para receber quem eu amo.',
    intentionTag: 'Acolhimento',
    keywords: ['sobrado', 'casa grande', 'espaço', 'família', 'imóvel'],
    photoUrl: PHOTOS.casSobrado,
    fallbackUrl: PHOTOS.casApartamento,
    aiPrompt:
      'Editorial 35mm architectural photograph of a serene modern two-story Brazilian minimalist house facade with warm cream stucco walls, natural teak wood pergola and sunlit tropical garden, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_cas_piscina',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    filterKey: 'Casa própria',
    title: 'Casa com piscina',
    content: 'Dias de sol, descanso e celebração.',
    intentionTag: 'Prazer',
    keywords: ['piscina', 'casa com piscina', 'quintal', 'lazer', 'sol'],
    photoUrl: PHOTOS.casPiscina,
    fallbackUrl: PHOTOS.casPraia,
    aiPrompt:
      'Editorial 35mm architectural photograph of a tranquil sunlit backyard swimming pool bordered by warm honed travertine deck, linen sun loungers and olive tree shadows, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_cas_chaves',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    filterKey: 'Casa própria',
    title: 'Entrada e chaves',
    content: 'Pegar as chaves e decorar com calma.',
    intentionTag: 'Pertencimento',
    keywords: ['chaves', 'entrada', 'decoração', 'reforma', 'móveis', 'lar'],
    photoUrl: PHOTOS.casChaves,
    fallbackUrl: PHOTOS.casApartamento,
    aiPrompt:
      'Warm tactile 35mm still life of minimalist brass apartment keys on linen fabric beside ceramic bowl and soft morning light shadows, cozy new home aesthetic, no text',
    card_bg: '#FFFFFF',
  },

  /* 6. Saúde (linguagem acolhedora e respeitosa) */
  {
    id: 'cur_sau_academia',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Academia',
    content: 'Fortalecer o corpo no meu ritmo.',
    intentionTag: 'Vitalidade',
    keywords: ['academia', 'treino', 'musculação', 'exercício', 'saúde'],
    photoUrl: PHOTOS.sauAcademia,
    fallbackUrl: PHOTOS.sauEstetica,
    aiPrompt:
      'Editorial 35mm film photograph of a serene boutique modern gym interior featuring a wooden rack of matte bronze and charcoal dumbbells, kettlebells, a squat rack with barbell, and a minimalist oak bench with folded oatmeal towel and ceramic water bottle against warm cream plaster walls, tall sunlit windows with sheer beige linen curtains, no text or logos',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_sau_fitness',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Movimento e vigor',
    content: 'Disposição e saúde sem pressões.',
    intentionTag: 'Energia',
    keywords: ['fitness', 'corpo', 'bem-estar', 'saúde', 'movimento', 'energia'],
    photoUrl: PHOTOS.sauFitness,
    fallbackUrl: PHOTOS.sauAcademia,
    aiPrompt:
      'Serene 35mm wellness photograph of a rolled warm oatmeal linen yoga mat, matte terracotta ceramic water carafe and folded beige hand towel on sunlit wide-plank oak floor, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_sau_estetica',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Estética gentil',
    content: 'Cuidados com a pele e autoestima.',
    intentionTag: 'Autoestima',
    keywords: ['estética', 'procedimentos estéticos', 'skincare', 'pele', 'autocuidado'],
    photoUrl: PHOTOS.sauEstetica,
    fallbackUrl: PHOTOS.sauConsulta,
    aiPrompt:
      'Minimalist skincare and spa still life on 35mm film, amber glass dropper bottle, folded cream linen towel and soft white flowers on travertine tray, warm daylight, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_sau_manicure',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Manicure',
    content: 'Pausa simples e carinho nas mãos.',
    intentionTag: 'Pausa',
    keywords: ['manicure', 'unhas', 'salão', 'autocuidado', 'beleza'],
    photoUrl: PHOTOS.sauManicure,
    fallbackUrl: PHOTOS.sauEstetica,
    aiPrompt:
      'Soft editorial 35mm close-up photograph of delicate manicured hands with glossy sheer nude nail polish gently holding a handmade blush ceramic tea cup on warm cream linen cloth, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_sau_dentista',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Dentista',
    content: 'Sorriso cuidado com prevenção regular.',
    intentionTag: 'Prevenção',
    keywords: ['dentista', 'dentes', 'sorriso', 'odontologia', 'consulta'],
    photoUrl: PHOTOS.sauDentista,
    fallbackUrl: PHOTOS.sauConsulta,
    aiPrompt:
      'Editorial 35mm film photograph of a serene sunlit modern boutique dental clinic room featuring a minimalist warm beige leather dental chair, articulated overhead dental examination light, pale oak cabinetry, eucalyptus vase and tall window with sheer cream linen curtains, no text or logos',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_sau_consulta',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Consulta médica',
    content: 'Check-ups em dia como amor-próprio.',
    intentionTag: 'Cuidado',
    keywords: ['consulta médica', 'médico', 'check-up', 'exames', 'saúde'],
    photoUrl: PHOTOS.sauConsulta,
    fallbackUrl: PHOTOS.sauEstetica,
    aiPrompt:
      'Editorial 35mm film photograph of a warm reassuring medical check-up consultation in a sunlit modern doctor office, a caring female physician in a white coat and stethoscope talking kindly with a smiling relaxed patient across a pale oak desk, open notebook, brass pen and indoor olive tree, no readable text or logos',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_sau_gineco',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Cuidado ginecológico',
    content: 'Saúde da mulher com acolhimento.',
    intentionTag: 'Acolhimento',
    keywords: ['ginecologista', 'ginecológico', 'saúde da mulher', 'preventivo', 'consulta', 'rotina'],
    photoUrl: PHOTOS.sauGineco,
    fallbackUrl: PHOTOS.sauConsulta,
    aiPrompt:
      'Soft respectful 35mm editorial still life photograph of delicate dusty rose garden roses in a minimalist cream stoneware vase beside warm morning sunlight streaming through sheer linen curtains, no text',
    isSensitive: true,
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_sau_mamo',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Mamografia',
    content: 'Prevenção atenta e carinho com a vida.',
    intentionTag: 'Proteção',
    keywords: ['mamografia', 'prevenção', 'saúde da mulher', 'exame', 'cuidado'],
    photoUrl: PHOTOS.sauMamo,
    fallbackUrl: PHOTOS.sauConsulta,
    aiPrompt:
      'Respectful, calm, reassuring editorial 35mm film photograph of a serene modern women health imaging suite featuring a minimalist matte white and warm cream mammography screening unit in soft natural morning sunlight, sand plaster walls, sheer blush-beige linen curtain, dusty-rose garden roses and folded cream cotton robe, no people or text',
    isSensitive: true,
    card_bg: '#FFFFFF',
  },

  /* 7. Amor e família */
  {
    id: 'cur_amo_filhos',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Filhos',
    content: 'Memórias leves e laços de ternura.',
    intentionTag: 'Afeto',
    keywords: ['filhos', 'maternidade', 'crianças', 'família', 'amor'],
    photoUrl: PHOTOS.amoFilhos,
    fallbackUrl: PHOTOS.amoCasamento,
    aiPrompt:
      'Warm candid 35mm film photograph of family dinner table outdoors at golden hour with hands reaching for fresh bread and linen tablecloth, tender joyful intimacy, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_amo_reconciliacao',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Pontes e diálogo',
    content: 'Espaço ao perdão e paz em família.',
    intentionTag: 'Paz',
    keywords: ['reconciliação', 'parentes', 'perdão', 'diálogo', 'família', 'paz'],
    photoUrl: PHOTOS.amoReconciliacao,
    fallbackUrl: PHOTOS.amoFilhos,
    aiPrompt:
      'Tender 35mm editorial film photograph of two warm stoneware tea cups resting side by side on a sunlit cream linen tablecloth with a fresh olive sprig and afternoon shadows, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_amo_novo_amor',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Novo amor',
    content: 'Aberta a uma parceria gentil e real.',
    intentionTag: 'Abertura',
    keywords: ['novo amor', 'relacionamento', 'parceria', 'namoro', 'amor'],
    photoUrl: PHOTOS.amoNovoAmor,
    fallbackUrl: PHOTOS.amoCasamento,
    aiPrompt:
      'Romantic subtle 35mm editorial photograph of a fresh bouquet of blush peonies and garden roses wrapped in warm cream kraft paper on a wooden Parisian cafe table in golden hour sunlight, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_amo_divorcio',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Fechar o ciclo',
    content: 'Recomeçar um novo capítulo em paz.',
    intentionTag: 'Recomeço',
    keywords: ['divórcio', 'separação', 'recomeço', 'paz', 'novo ciclo', 'autocuidado'],
    photoUrl: PHOTOS.amoDivorcio,
    fallbackUrl: PHOTOS.amoReconciliacao,
    aiPrompt:
      'Quiet poetic 35mm film photograph of calm sunrise light shining across a serene minimalist room with open linen curtains and fresh breeze, peaceful new chapter mood, no text',
    isSensitive: true,
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_amo_casamento',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Casamento',
    content: 'Celebrar uma união com propósito.',
    intentionTag: 'União',
    keywords: ['casamento', 'noivado', 'aliança', 'união', 'amor'],
    photoUrl: PHOTOS.amoCasamento,
    fallbackUrl: PHOTOS.amoFilhos,
    aiPrompt:
      'Editorial 35mm wedding photography of minimalist gold bands resting softly on cream silk beside white gardenias, natural sunlit glow, timeless intimate elegance, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_amo_bebe',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Bebê',
    content: 'Acolher nova vida com rede de apoio.',
    intentionTag: 'Ternura',
    keywords: ['bebê', 'gravidez', 'maternidade', 'chegada', 'família'],
    photoUrl: PHOTOS.amoBebe,
    fallbackUrl: PHOTOS.amoFilhos,
    aiPrompt:
      'Soft warm 35mm editorial photograph of tiny hand-knitted cream wool baby booties resting neatly atop a folded oatmeal organic cotton blanket beside soft sunlit nursery window, no text',
    card_bg: '#FFFFFF',
  },

  /* 8. Morar fora */
  {
    id: 'cur_ext_passaporte',
    type: 'image',
    frame: 'polaroid',
    category: 'Morar fora',
    filterKey: 'Morar fora',
    title: 'Passaporte',
    content: 'Documentos prontos para o mundo.',
    intentionTag: 'Coragem',
    keywords: ['passaporte', 'documento', 'cidadania', 'exterior', 'morar fora'],
    photoUrl: PHOTOS.extPassaporte,
    fallbackUrl: PHOTOS.extImigracao,
    aiPrompt:
      'Editorial 35mm still life of neutral leather passport holder beside wooden table coffee cup, linen notebook and soft window sunlight, calm international relocation vibe, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_ext_aviao',
    type: 'image',
    frame: 'polaroid',
    category: 'Morar fora',
    filterKey: 'Morar fora',
    title: 'Voo de mudança',
    content: 'Travessia para viver em outro país.',
    intentionTag: 'Travessia',
    keywords: ['avião', 'voo', 'mudança', 'exterior', 'morar fora'],
    photoUrl: PHOTOS.extAviao,
    fallbackUrl: PHOTOS.extImigracao,
    aiPrompt:
      'Editorial 35mm travel photograph from a quiet sunlit airport departure lounge window overlooking a sleek silver airplane wing on the tarmac at soft pastel dawn sky, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_ext_visto',
    type: 'image',
    frame: 'polaroid',
    category: 'Morar fora',
    filterKey: 'Morar fora',
    title: 'Visto aprovado',
    content: 'Etapas vencidas com organização.',
    intentionTag: 'Aprovação',
    keywords: ['visto', 'consulado', 'aprovação', 'permissão', 'imigração'],
    photoUrl: PHOTOS.extVisto,
    fallbackUrl: PHOTOS.extPassaporte,
    aiPrompt:
      'Editorial 35mm overhead photograph of a cream linen travel document organizer folder, blank cream boarding pass card silhouette, vintage brass fountain pen and warm latte cup on sunlit oak desk, no text',
    card_bg: '#FFFFFF',
  },
  {
    id: 'cur_ext_imigracao',
    type: 'image',
    frame: 'polaroid',
    category: 'Morar fora',
    filterKey: 'Morar fora',
    title: 'Mala de mudança',
    content: 'Levar o essencial para um novo lar.',
    intentionTag: 'Recomeço',
    keywords: ['imigração', 'mala de mudança', 'mudança', 'intercâmbio', 'morar fora', 'exterior'],
    photoUrl: PHOTOS.extImigracao,
    fallbackUrl: PHOTOS.extPassaporte,
    aiPrompt:
      'Editorial 35mm photograph of a charming sunlit European balcony overlooking terracotta rooftops at golden hour with packed beige suitcase beside doorway, serene new home abroad, no text',
    card_bg: '#FFFFFF',
  },
]);

export function pickSurpriseFromCurated(
  pool: CuratedLibraryItem[],
  min = 3,
  max = 6,
): CuratedLibraryItem[] {
  const source = pool.length >= min ? pool : CURATED_LIBRARY;
  const shuffled = [...source].sort(() => Math.random() - 0.5);
  const count = Math.min(
    shuffled.length,
    Math.floor(Math.random() * (max - min + 1)) + min,
  );
  return shuffled.slice(0, count);
}
