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

/** 72 fotografias editoriais 35mm únicas — zero repetição em toda a biblioteca */
const PHOTOS = {
  // Viagens (7 únicas)
  viaEiffel: '/src/assets/images/photo_paris_eiffel_1798404370122.jpg',
  viaLondon: '/src/assets/images/photo_london_bigben_1798404369461.jpg',
  viaThailand: '/src/assets/images/photo_thailand_temple_1798404370811.jpg',
  viaAviao: '/src/assets/images/photo_airplane_window_1798404370092.jpg',
  viaTrem: '/src/assets/images/photo_scenic_train_1798404371085.jpg',
  viaMalas: '/src/assets/images/mova_via_malas_checklist_1798405725219.jpg',
  viaSolo: '/src/assets/images/mova_viagem_solo_negra_1798467763910.jpg',

  // Carreira (8 únicas)
  carPromocao: '/src/assets/images/mova_promocao_mulher_negra_1798466610704.jpg',
  carCargo: '/src/assets/images/mova_car_new_role_1798404994601.jpg',
  carEspec: '/src/assets/images/photo_career_specialization_1798404372191.jpg',
  carLinkedin: '/src/assets/images/photo_career_laptop_1798404372021.jpg',
  carMesa: '/src/assets/images/mova_home_office_1798461751930.jpg',
  carLideranca: '/src/assets/images/mova_car_stage_1798404993641.jpg',
  carProjetoAutoral: '/src/assets/images/goal_career_editorial_1798400247955.jpg',
  carEquilibrio: '/src/assets/images/mova_fechando_laptop_1798467765126.jpg',

  // Finanças (9 únicas)
  finCartao: '/src/assets/images/mova_fin_credit_cards_1798405947802.jpg',
  finSerasa: '/src/assets/images/mova_score_positivo_1798466401066.jpg',
  finInvest: '/src/assets/images/mova_fin_invest_chart_clean_1798406116972.jpg',
  finDinheiro: '/src/assets/images/goal_finance_editorial_1798400248958.jpg',
  finDolar: '/src/assets/images/mova_fin_dollar_bills_1798405880091.jpg',
  finPlanejamento: '/src/assets/images/mova_calendario_planejamento_1798466400200.jpg',
  finCarroChaves: '/src/assets/images/mova_fin_carro_chaves_1798461464345.jpg',
  finPaz: '/src/assets/images/mova_saldo_bancario_realista_1798467779245.jpg',
  finNovaRenda: '/src/assets/images/mova_home_financas_1798461128382.jpg',

  // Estudo (10 únicas)
  estDiploma: '/src/assets/images/mova_est_diploma_1798404996782.jpg',
  estUniversidade: '/src/assets/images/mova_universidade_campus_1798466400977.jpg',
  estCertificado: '/src/assets/images/mova_est_cert_1798405007828.jpg',
  estConcurso: '/src/assets/images/mova_lista_aprovacao_1798466400901.jpg',
  estBiblioteca: '/src/assets/images/mova_est_livros_1798406226122.jpg',
  estHabilidades: '/src/assets/images/mova_est_exam_1798405009901.jpg',
  estInstrumento: '/src/assets/images/mova_instrumento_musical_1798466972743.jpg',
  estOratoria: '/src/assets/images/photo_career_leadership_1798404371742.jpg',
  estLeitura: '/src/assets/images/inspo_estudos_1798402680290.jpg',
  estHobby: '/src/assets/images/mova_hobby_criativo_1798466973615.jpg',

  // Casa própria (8 únicas)
  casPraia: '/src/assets/images/photo_house_beach_pool_1798404385199.jpg',
  casMcmv: '/src/assets/images/mova_recebendo_chaves_1798468092086.jpg',
  casApartamento: '/src/assets/images/mova_predio_apartamentos_1798466401498.jpg',
  casSobrado: '/src/assets/images/mova_cas_sobrado_1798405008754.jpg',
  casPiscina: '/src/assets/images/mova_cas_pool_1798405009409.jpg',
  casChaves: '/src/assets/images/photo_house_keys_1798404385062.jpg',
  casCantinhoVerde: '/src/assets/images/mova_quintal_plantas_1798467763654.jpg',
  casLarOrganizado: '/src/assets/images/inspo_casa_propria_1798401679162.jpg',

  // Saúde (15 únicas)
  sauAcademia: '/src/assets/images/mova_sau_academia_1798406446372.jpg',
  sauFitness: '/src/assets/images/mova_ioga_mulher_negra_1798467439187.jpg',
  sauEstetica: '/src/assets/images/mova_skincare_creme_1798467439751.jpg',
  sauManicure: '/src/assets/images/mova_sau_manicure_1798405011548.jpg',
  sauDentista: '/src/assets/images/mova_sau_dentista_1798406546862.jpg',
  sauConsulta: '/src/assets/images/mova_sau_consulta_1798406547643.jpg',
  sauGineco: '/src/assets/images/mova_sau_gineco_1798405023982.jpg',
  sauMamo: '/src/assets/images/mova_sau_mamo_1798406547448.jpg',
  sauRotinaFitness: '/src/assets/images/mova_morena_exercicio_1798467438906.jpg',
  sauCorpoForte: '/src/assets/images/mova_corpo_normal_forca_1798467585931.jpg',
  sauAlimentacao: '/src/assets/images/mova_alimentacao_saudavel_1798466971844.jpg',
  sauCheckup: '/src/assets/images/mova_consulta_medica_negra_1798467440676.jpg',
  sauTerapia: '/src/assets/images/mova_terapia_acolhimento_1798466972451.jpg',
  sauSono: '/src/assets/images/mova_fin_clean_1798404995069.jpg',
  sauRitual: '/src/assets/images/photo_health_care_1798404387517.jpg',

  // Amor e família (10 únicas)
  amoFilhos: '/src/assets/images/mova_bebes_diversos_1798466520154.jpg',
  amoReconciliacao: '/src/assets/images/mova_amo_bridge_1798405025250.jpg',
  amoNovoAmor: '/src/assets/images/mova_amo_newlove_1798405025466.jpg',
  amoDivorcio: '/src/assets/images/vision_board_hero_1798400247999.jpg',
  amoCasamento: '/src/assets/images/photo_love_wedding_baby_1798404385535.jpg',
  amoBebe: '/src/assets/images/mova_amo_baby_1798405025284.jpg',
  amoAmizades: '/src/assets/images/mova_amizades_cafe_1798466972767.jpg',
  amoTempoFamilia: '/src/assets/images/inspo_amor_familia_1798401681008.jpg',
  amoLeve: '/src/assets/images/inspo_viagens_1798401677792.jpg',
  amoPet: '/src/assets/images/mova_pet_cachorro_1798466973447.jpg',

  // Morar fora (5 únicas)
  extPassaporte: '/src/assets/images/photo_abroad_passport_1798404386351.jpg',
  extAviao: '/src/assets/images/mova_ext_flight_1798405026633.jpg',
  extVisto: '/src/assets/images/mova_visto_aprovado_1798466716395.jpg',
  extImigracao: '/src/assets/images/mova_malas_viagem_1798467439943.jpg',
  extTemporada: '/src/assets/images/mova_museu_galeria_1798467763176.jpg',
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
  /* ---------- Novas inspirações (24 únicas) ---------- */

  /* Saúde (+7) */
  {
    id: 'cur_sau_rotina_fitness',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Rotina fitness',
    content: 'Constância no movimento, treino e disposição diária.',
    intentionTag: 'Constância',
    keywords: ['academia', 'treino', 'exercício', 'pilates', 'corrida', 'rotina fitness', 'fitness'],
    photoUrl: PHOTOS.sauRotinaFitness,
    fallbackUrl: PHOTOS.sauAcademia,
    aiPrompt:
      'Sunlit boutique pilates and yoga studio with wooden reformer, cork mat and linen curtains, 35mm film aesthetic',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_sau_corpo_forte',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Corpo saudável e forte',
    content: 'Energia, vitalidade e respeito ao meu próprio ritmo.',
    intentionTag: 'Vitalidade',
    keywords: ['corpo saudável', 'força', 'bem-estar', 'energia', 'vitalidade', 'saúde'],
    photoUrl: PHOTOS.sauCorpoForte,
    fallbackUrl: PHOTOS.sauFitness,
    aiPrompt:
      'Folded organic cream linen towel with blush ribbon and ceramic bowl of chamomile flowers on sunlit oak table, 35mm film aesthetic',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_sau_alimentacao',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Alimentação saudável',
    content: 'Refeições coloridas, nutritivas e feitas com prazer.',
    intentionTag: 'Nutrição',
    keywords: ['dieta', 'dieta saudável', 'nutrição', 'comer bem', 'água', 'alimentação', 'receitas'],
    photoUrl: PHOTOS.sauAlimentacao,
    fallbackUrl: PHOTOS.sauEstetica,
    aiPrompt:
      'Overhead 35mm photograph of vibrant healthy Mediterranean bowl with avocado, roasted sweet potato, greens and lemon water carafe',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_sau_checkup',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Check-up de saúde',
    content: 'Exames preventivos e consultas anuais em dia.',
    intentionTag: 'Prevenção',
    keywords: ['check-up', 'check up', 'checkup', 'médico', 'ginecologista', 'mamografia', 'sangue', 'dentista', 'exames'],
    photoUrl: PHOTOS.sauCheckup,
    fallbackUrl: PHOTOS.sauConsulta,
    aiPrompt:
      'Calm minimalist sunlit health clinic room with neutral linen and oak details, editorial 35mm film photograph',
    isSensitive: true,
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_sau_terapia',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Fazer terapia',
    content: 'Cuidar da saúde emocional com escuta, limites e clareza.',
    intentionTag: 'Acolhimento',
    keywords: ['terapia', 'psicóloga', 'psicologia', 'saúde mental', 'autoconhecimento', 'ansiedade', 'emocional'],
    photoUrl: PHOTOS.sauTerapia,
    fallbackUrl: PHOTOS.sauConsulta,
    aiPrompt:
      'Sunlit cream boucle armchair with dusty rose pillow, herbal tea, open journal and olive tree, calm therapy room, 35mm film',
    isSensitive: true,
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_sau_sono',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Sono reparador',
    content: 'Noites tranquilas e ritual noturno longe das telas.',
    intentionTag: 'Descanso',
    keywords: ['sono', 'dormir', 'descanso', 'desconectar', 'insônia', 'noite', 'chá'],
    photoUrl: PHOTOS.sauSono,
    fallbackUrl: PHOTOS.sauEstetica,
    aiPrompt:
      'Steaming chamomile tea mug beside olive branch and closed cream linen journal in soft golden light, 35mm film aesthetic',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_sau_ritual',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    filterKey: 'Saúde',
    title: 'Ritual de autocuidado',
    content: 'Pausas reais para cuidar da pele, mente e presença.',
    intentionTag: 'Presença',
    keywords: ['skincare', 'pausa', 'calma', 'autocuidado', 'pele', 'banho', 'presença'],
    photoUrl: PHOTOS.sauRitual,
    fallbackUrl: PHOTOS.sauEstetica,
    aiPrompt:
      'Minimalist botanical face oil dropper, blush folded gauze towel, chamomile flowers and bath salts on travertine, 35mm film',
    card_bg: '#FAF7F4',
  },

  /* Estudo (+5) */
  {
    id: 'cur_est_habilidades',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Novas habilidades',
    content: 'Curiosidade viva para aprender algo fora da rotina.',
    intentionTag: 'Curiosidade',
    keywords: ['aprender', 'curso', 'workshop', 'habilidades', 'estudo', 'novidade'],
    photoUrl: PHOTOS.estHabilidades,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Calm study corner with analog desk clock, linen textbooks and ceramic coffee mug in warm daylight, 35mm film',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_est_instrumento',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Instrumento musical',
    content: 'Aprender acordes, piano ou violão no meu tempo.',
    intentionTag: 'Expressão',
    keywords: ['música', 'tocar instrumento', 'violão', 'piano', 'canto', 'acordes', 'instrumento'],
    photoUrl: PHOTOS.estInstrumento,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Warm sunlit music corner with natural wood acoustic guitar and cream upright piano with sheet music, 35mm film',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_est_oratoria',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Curso de oratória',
    content: 'Comunicar minhas ideias em público com firmeza e calma.',
    intentionTag: 'Voz',
    keywords: ['oratória', 'falar em público', 'comunicação', 'apresentação', 'voz', 'dicção'],
    photoUrl: PHOTOS.estOratoria,
    fallbackUrl: PHOTOS.carLideranca,
    aiPrompt:
      'Confident woman speaking calmly in a sunlit modern creative studio meeting, 35mm film editorial photography',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_est_leitura',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Hábito de leitura',
    content: 'Páginas diárias que ampliam repertório e imaginação.',
    intentionTag: 'Repertório',
    keywords: ['livros', 'ler', 'literatura', 'leitura', 'hábito de leitura', 'páginas'],
    photoUrl: PHOTOS.estLeitura,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Open botanical books, handwritten notebook and herbal tea cup by a sunlit garden window, 35mm film',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_est_hobby',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    filterKey: 'Estudo',
    title: 'Hobby criativo',
    content: 'Cerâmica, pintura ou fotografia só pelo prazer de criar.',
    intentionTag: 'Criação',
    keywords: ['arte', 'manual', 'criatividade', 'cerâmica', 'pintura', 'aquarela', 'fotografia', 'hobby'],
    photoUrl: PHOTOS.estHobby,
    fallbackUrl: PHOTOS.estBiblioteca,
    aiPrompt:
      'Overhead 35mm photograph of pottery and watercolor studio table with ceramic bowls, paintbrushes and blush linen apron',
    card_bg: '#FAF7F4',
  },

  /* Amor e família (+4) */
  {
    id: 'cur_amo_amizades',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Cuidar das amizades',
    content: 'Estar presente com amigas queridas em cafés e risadas.',
    intentionTag: 'Presença',
    keywords: ['amigas', 'amizade', 'social', 'encontros', 'café', 'amigos'],
    photoUrl: PHOTOS.amoAmizades,
    fallbackUrl: PHOTOS.amoFilhos,
    aiPrompt:
      'Three diverse smiling women friends laughing over coffee and croissants at a sunlit cafe table, 35mm film',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_amo_tempo_familia',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Tempo em família',
    content: 'Almoços sem pressa e memórias afetivas com quem amo.',
    intentionTag: 'Raízes',
    keywords: ['pais', 'filhos', 'casa cheia', 'afeto', 'família', 'almoço', 'encontro'],
    photoUrl: PHOTOS.amoTempoFamilia,
    fallbackUrl: PHOTOS.amoFilhos,
    aiPrompt:
      'Warm candid outdoor family table at golden hour with fresh bread and linen tablecloth, 35mm film aesthetic',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_amo_leve',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Amor leve e recíproco',
    content: 'Parceria madura com diálogo, admiração e paz.',
    intentionTag: 'Reciprocidade',
    keywords: ['relacionamento', 'casal', 'namoro', 'parceria', 'amor leve', 'diálogo'],
    photoUrl: PHOTOS.amoLeve,
    fallbackUrl: PHOTOS.amoNovoAmor,
    aiPrompt:
      'Two ceramic coffee cups on a sunlit coastal balcony with blowing sheer linen curtains and pink bougainvillea, 35mm film',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_amo_pet',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    filterKey: 'Amor e família',
    title: 'Companhia de um pet',
    content: 'Passeios, afeto diário e alegria simples em casa.',
    intentionTag: 'Afeto',
    keywords: ['cachorro', 'gato', 'adotar pet', 'pet', 'animal', 'companheiro'],
    photoUrl: PHOTOS.amoPet,
    fallbackUrl: PHOTOS.amoTempoFamilia,
    aiPrompt:
      'Calm golden retriever dog resting on oatmeal linen rug in a sunlit living room beside green balcony plants, 35mm film',
    card_bg: '#FAF7F4',
  },

  /* Carreira (+2) */
  {
    id: 'cur_car_projeto_autoral',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    filterKey: 'Carreira',
    title: 'Projeto autoral',
    content: 'Tirar do papel uma ideia, marca ou mentoria própria.',
    intentionTag: 'Autonomia',
    keywords: ['projeto autoral', 'marca', 'mentoria', 'empreender', 'ideia', 'negócio'],
    photoUrl: PHOTOS.carProjetoAutoral,
    fallbackUrl: PHOTOS.carMesa,
    aiPrompt:
      'Dusty rose linen hardcover notebook, brass fountain pen and dried branch on travertine stone in morning light, 35mm film',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_car_equilibrio',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    filterKey: 'Carreira',
    title: 'Equilíbrio e limites',
    content: 'Encerrar o expediente no horário e proteger minha vida.',
    intentionTag: 'Limites',
    keywords: ['equilíbrio', 'limites', 'descanso', 'vida pessoal', 'expediente', 'rotina'],
    photoUrl: PHOTOS.carEquilibrio,
    fallbackUrl: PHOTOS.carMesa,
    aiPrompt:
      'Sunlit rattan reading chair by open window with sheer linen curtains and warm tea mug, peaceful afternoon pause, 35mm film',
    card_bg: '#FAF7F4',
  },

  /* Finanças (+2) */
  {
    id: 'cur_fin_paz',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Paz financeira',
    content: 'Organizar contas, quitar pendências e respirar aliviada.',
    intentionTag: 'Alívio',
    keywords: ['dívidas', 'serasa', 'orçamento', 'paz financeira', 'pendências', 'contas'],
    photoUrl: PHOTOS.finPaz,
    fallbackUrl: PHOTOS.finPlanejamento,
    aiPrompt:
      'Clean cream card sleeve, brass clip and stoneware espresso cup on sunlit travertine stone, 35mm film aesthetic',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_fin_nova_renda',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    filterKey: 'Finanças',
    title: 'Nova fonte de renda',
    content: 'Valorizar meu trabalho e ampliar meus ganhos mensais.',
    intentionTag: 'Expansão',
    keywords: ['renda extra', 'nova fonte de renda', 'ganhos', 'faturamento', 'freela', 'valorizar'],
    photoUrl: PHOTOS.finNovaRenda,
    fallbackUrl: PHOTOS.finDinheiro,
    aiPrompt:
      'Minimalist tablet displaying growth chart beside leather wallet, golden pen and calculator on travertine desk, 35mm film',
    card_bg: '#FAF7F4',
  },

  /* Casa própria (+2) */
  {
    id: 'cur_cas_cantinho_verde',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    filterKey: 'Casa própria',
    title: 'Cantinho verde',
    content: 'Luz natural, plantas vivas e frescor pela casa.',
    intentionTag: 'Frescor',
    keywords: ['plantas', 'cantinho verde', 'jardim', 'folhagens', 'luz natural', 'decoração'],
    photoUrl: PHOTOS.casCantinhoVerde,
    fallbackUrl: PHOTOS.casApartamento,
    aiPrompt:
      'Sunlit wooden shelf with fresh eucalyptus stem in glass vase, handmade stoneware bowls and fiddle-leaf fig plant, 35mm film',
    card_bg: '#FAF7F4',
  },
  {
    id: 'cur_cas_lar_organizado',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    filterKey: 'Casa própria',
    title: 'Lar organizado',
    content: 'Ambientes leves onde cada coisa tem seu lugar.',
    intentionTag: 'Leveza',
    keywords: ['organização', 'lar organizado', 'arrumar casa', 'minimalismo', 'casa', 'rotina'],
    photoUrl: PHOTOS.casLarOrganizado,
    fallbackUrl: PHOTOS.casApartamento,
    aiPrompt:
      'Spotless calm sunlit living room with cream linen sofa, travertine coffee table and olive branch vase, 35mm film',
    card_bg: '#FAF7F4',
  },

  /* Viagens (+1) */
  {
    id: 'cur_via_solo',
    type: 'image',
    frame: 'polaroid',
    category: 'Viagens',
    filterKey: 'Viagens',
    title: 'Viagem solo',
    content: 'Conhecer um destino novo na minha própria companhia.',
    intentionTag: 'Liberdade',
    keywords: ['viagem solo', 'sozinha', 'autonomia', 'aventura', 'destino', 'viagem'],
    photoUrl: PHOTOS.viaSolo,
    fallbackUrl: PHOTOS.viaMalas,
    aiPrompt:
      'Minimalist linen travel document organizer, blank boarding pass silhouette, brass pen and latte on oak table, 35mm film',
    card_bg: '#FAF7F4',
  },

  /* Morar fora (+1) */
  {
    id: 'cur_ext_temporada',
    type: 'image',
    frame: 'polaroid',
    category: 'Morar fora',
    filterKey: 'Morar fora',
    title: 'Temporada cultural',
    content: 'Viver semanas de imersão em outra língua e cultura.',
    intentionTag: 'Imersão',
    keywords: ['intercâmbio', 'imersão', 'língua', 'cultura', 'temporada', 'exterior', 'morar fora'],
    photoUrl: PHOTOS.extTemporada,
    fallbackUrl: PHOTOS.extImigracao,
    aiPrompt:
      'Classic European university architecture and sunlit stone library courtyard in warm afternoon light, 35mm film',
    card_bg: '#FAF7F4',
  },
]);

export interface GoalStarterFromBoard {
  completion_criteria: string;
  next_15min_step: string;
  initial_steps: [string, string, string];
}

const GOAL_STARTERS_BY_TITLE: Record<string, GoalStarterFromBoard> = {
  'rotina fitness': {
    completion_criteria: 'Treinar com regularidade por 8 semanas seguidas, respeitando descanso e energia.',
    next_15min_step: 'Escolher 3 horários fixos na agenda da semana para me movimentar.',
    initial_steps: [
      'Definir a modalidade principal (academia, pilates ou corrida)',
      'Separar roupa e horários viáveis na semana',
      'Registrar a primeira semana completa de treinos',
    ],
  },
  'corpo saudável e forte': {
    completion_criteria: 'Sentir mais disposição diária, mobilidade e constância nos hábitos físicos por 3 meses.',
    next_15min_step: 'Anotar 2 sinais práticos de força e energia que quero perceber no meu dia.',
    initial_steps: [
      'Planejar rotina equilibrada de força, mobilidade e descanso',
      'Acompanhar evolução semanal de disposição sem comparações',
      'Revisar metas de movimento ao final de cada mês',
    ],
  },
  'alimentação saudável': {
    completion_criteria: 'Manter pelo menos 5 dias por semana com refeições planejadas, variadas e boa hidratação.',
    next_15min_step: 'Listar 3 refeições práticas e gostosas para incluir no cardápio da semana.',
    initial_steps: [
      'Montar lista base de compras com alimentos naturais',
      'Organizar pré-preparo simples para almoços da semana',
      'Deixar garrafa de água por perto durante o trabalho',
    ],
  },
  'check-up de saúde': {
    completion_criteria: 'Todas as consultas e exames preventivos anuais agendados, realizados e avaliados.',
    next_15min_step: 'Conferir a data dos últimos exames e escolher a primeira consulta para marcar.',
    initial_steps: [
      'Listar consultas essenciais do ano (clínico, gineco e dentista)',
      'Agendar os primeiros horários pelo convênio ou rede escolhida',
      'Realizar exames e guardar resultados em pasta organizada',
    ],
  },
  'fazer terapia': {
    completion_criteria: 'Encontrar profissional acolhedora e manter sessões regulares por pelo menos 3 meses.',
    next_15min_step: 'Anotar 3 temas ou limites que mais quero cuidar na terapia agora.',
    initial_steps: [
      'Definir formato (online ou presencial) e orçamento mensal',
      'Pesquisar indicações e agendar conversa inicial',
      'Reservar horário fixo na semana com privacidade',
    ],
  },
  'sono reparador': {
    completion_criteria: 'Dormir bem na maioria das noites por 30 dias com ritual noturno longe das telas.',
    next_15min_step: 'Configurar alarme gentil para iniciar o desligamento das telas hoje à noite.',
    initial_steps: [
      'Definir horário regular para deitar e acordar',
      'Criar ritual simples (chá, luz baixa e livro) 30 min antes',
      'Ajustar ambiente do quarto para mais conforto e silêncio',
    ],
  },
  'ritual de autocuidado': {
    completion_criteria: 'Cumprir ao menos 3 pausas semanais intencionais para pele, mente e presença.',
    next_15min_step: 'Escolher um momento curto de hoje para uma pausa tranquila sem celular.',
    initial_steps: [
      'Simplificar rotina de skincare que caiba no dia real',
      'Reservar bloco semanal só para descanso e presença',
      'Manter itens favoritos acessíveis no quarto ou banheiro',
    ],
  },
  'novas habilidades': {
    completion_criteria: 'Concluir um curso ou oficina prática e aplicar a nova habilidade em um projeto real.',
    next_15min_step: 'Listar 2 temas que despertam minha curiosidade e escolher o favorito.',
    initial_steps: [
      'Pesquisar curso ou workshop curto e bem avaliado',
      'Reservar 2 blocos semanais de estudo na agenda',
      'Criar um pequeno exercício prático ao final do curso',
    ],
  },
  'instrumento musical': {
    completion_criteria: 'Tocar 3 músicas completas com fluidez no ritmo escolhido após 3 meses de prática.',
    next_15min_step: 'Escolher o instrumento e separar 15 minutos de prática para a primeira aula.',
    initial_steps: [
      'Definir aulas (presencial, online ou app guiado)',
      'Estabelecer prática leve de 15 a 20 min, 3x por semana',
      'Escolher a primeira música simples para treinar acordes',
    ],
  },
  'curso de oratória': {
    completion_criteria: 'Concluir curso/treino e realizar uma apresentação em público com segurança e clareza.',
    next_15min_step: 'Gravar um áudio curto de 1 minuto apresentando uma ideia para observar ritmo e voz.',
    initial_steps: [
      'Selecionar curso ou mentoria de comunicação e oratória',
      'Treinar postura, respiração e roteiro em voz alta',
      'Participar de uma apresentação ou reunião real aplicando as técnicas',
    ],
  },
  'hábito de leitura': {
    completion_criteria: 'Ler com constância pelo menos 4 livros completos nos próximos 6 meses.',
    next_15min_step: 'Escolher o próximo livro da pilha e ler as primeiras 10 páginas hoje.',
    initial_steps: [
      'Separar 3 títulos que quero realmente aproveitar este ano',
      'Criar horário fixo de 15 min de leitura (manhã ou noite)',
      'Registrar aprendizados ou trechos favoritos no diário',
    ],
  },
  'hobby criativo': {
    completion_criteria: 'Dedicar tempo semanal ao hobby e finalizar 3 peças ou criações autorais.',
    next_15min_step: 'Listar os materiais básicos necessários ou agendar aula experimental.',
    initial_steps: [
      'Escolher atividade criativa (cerâmica, pintura ou fotografia)',
      'Garantir materiais essenciais sem excessos',
      'Reservar 1 hora livre por semana para criar sem cobrança',
    ],
  },
  'cuidar das amizades': {
    completion_criteria: 'Manter encontros presenciais ou conversas de qualidade com amigas queridas todo mês.',
    next_15min_step: 'Enviar mensagem carinhosa para uma amiga sugerindo um café ou ligação.',
    initial_steps: [
      'Listar as amigas que quero manter ainda mais próximas',
      'Marcar pelo menos um encontro leve por mês na agenda',
      'Celebrar datas e conquistas com gestos simples',
    ],
  },
  'tempo em família': {
    completion_criteria: 'Realizar encontros ou almoços sem pressa em família pelo menos duas vezes por mês.',
    next_15min_step: 'Combinar a data do próximo almoço ou café com quem eu amo.',
    initial_steps: [
      'Alinhar uma data mensal fixa para estar junto sem celular',
      'Planejar cardápio ou passeio simples e afetivo',
      'Guardar uma foto ou memória no diário ao final do encontro',
    ],
  },
  'amor leve e recíproco': {
    completion_criteria: 'Cultivar vínculo saudável pautado em respeito, diálogo aberto e tempo de qualidade.',
    next_15min_step: 'Escrever no diário 3 valores inegociáveis para uma parceria madura.',
    initial_steps: [
      'Refletir sobre limites, expectativas e comunicação saudável',
      'Criar momentos reais de escuta e presença leve',
      'Rever com carinho o que traz paz e admiração mútua',
    ],
  },
  'companhia de um pet': {
    completion_criteria: 'Planejar custos, rotina e espaço para acolher o pet com cuidado e responsabilidade.',
    next_15min_step: 'Simular custos mensais (ração, veterinário e vacinas) no orçamento.',
    initial_steps: [
      'Confirmar tempo diário para passeios e cuidados básicos',
      'Adaptar a casa e separar itens iniciais essenciais',
      'Pesquisar adoção responsável ou clínicas de confiança',
    ],
  },
  'projeto autoral': {
    completion_criteria: 'Colocar a primeira versão do projeto autoral no ar e conquistar os primeiros feedbacks.',
    next_15min_step: 'Escrever em 5 linhas o propósito do projeto e quem ele vai ajudar.',
    initial_steps: [
      'Estruturar oferta, formato ou protótipo simples do projeto',
      'Separar blocos semanais protegidos para execução',
      'Compartilhar com pessoas de confiança e lançar primeira versão',
    ],
  },
  'equilíbrio e limites': {
    completion_criteria: 'Encerrar o expediente no horário combinado em 4 de cada 5 dias úteis no mês.',
    next_15min_step: 'Definir o horário limite de trabalho e criar um lembrete de encerramento.',
    initial_steps: [
      'Silenciar notificações de trabalho fora do horário',
      'Negociar prazos realistas e priorizar o essencial',
      'Criar ritual simples para marcar a transição para o descanso',
    ],
  },
  'paz financeira': {
    completion_criteria: 'Mapear todas as pendências, negociar acordos viáveis e manter contas mensais em dia.',
    next_15min_step: 'Listar saldos, faturas e vencimentos deste mês em um único lugar.',
    initial_steps: [
      'Organizar gastos fixos, variáveis e pendências prioritárias',
      'Renegociar dívidas com parcelas que caibam no orçamento',
      'Automatizar pagamentos e revisar o saldo toda semana',
    ],
  },
  'nova fonte de renda': {
    completion_criteria: 'Validar nova frente de ganhos e alcançar a primeira receita recorrente ou extra.',
    next_15min_step: 'Listar 3 habilidades minhas que podem virar serviço, produto ou consultoria.',
    initial_steps: [
      'Definir uma oferta simples e preço justo inicial',
      'Divulgar para rede próxima e contatos estratégicos',
      'Separar parte da renda extra diretamente para reserva',
    ],
  },
  'cantinho verde': {
    completion_criteria: 'Montar um espaço iluminado com plantas bem cuidadas e rotina simples de rega.',
    next_15min_step: 'Observar a luz natural do ambiente escolhido para selecionar plantas adequadas.',
    initial_steps: [
      'Escolher 3 espécies fáceis de cuidar para a luz da casa',
      'Selecionar vasos com boa drenagem e substrato correto',
      'Definir dias fixos na semana para rega e manutenção',
    ],
  },
  'lar organizado': {
    completion_criteria: 'Ambientes principais leves, destralhados e com rotina semanal prática de manutenção.',
    next_15min_step: 'Escolher uma gaveta ou bancada pequena e organizar em 15 minutos.',
    initial_steps: [
      'Destralhar um cômodo por semana doando o que não usa',
      'Definir lugar fixo para itens de uso diário',
      'Estabelecer rotina rápida de 10 min para manter a ordem',
    ],
  },
  'viagem solo': {
    completion_criteria: 'Viagem planejada, hospedagem segura reservada e roteiro vivido com leveza.',
    next_15min_step: 'Escolher 2 destinos que despertam paz e verificar melhor época do ano.',
    initial_steps: [
      'Definir orçamento total e datas disponíveis para a viagem',
      'Reservar passagens e hospedagem bem localizada e segura',
      'Montar roteiro flexível priorizando experiências favoritas',
    ],
  },
  'temporada cultural': {
    completion_criteria: 'Período de imersão definido, custos orçados, hospedagem reservada e cronograma pronto.',
    next_15min_step: 'Definir país, duração ideal (ex.: 2 a 4 semanas) e objetivo da imersão.',
    initial_steps: [
      'Planejar orçamento de estadia, curso e passagens',
      'Pesquisar documentação necessária e opções de alojamento',
      'Montar rotina cultural com visitas, cursos e prática do idioma',
    ],
  },
};

export function buildGoalStarterFromItem(input: {
  title: string;
  category: GoalCategory;
}): GoalStarterFromBoard {
  const key = input.title.trim().toLowerCase();
  if (GOAL_STARTERS_BY_TITLE[key]) {
    return GOAL_STARTERS_BY_TITLE[key];
  }

  return {
    completion_criteria: `Concluir "${input.title}" com clareza, constância e resultado visível na minha rotina.`,
    next_15min_step: `Reservar 15 minutos hoje para anotar o primeiro passo concreto de "${input.title}".`,
    initial_steps: [
      `Clarificar o que preciso para avançar em "${input.title}"`,
      'Separar um bloco fixo na agenda para começar esta semana',
      'Revisar o progresso e celebrar a primeira entrega',
    ],
  };
}

export function pickSurpriseFromCurated(
  pool: CuratedLibraryItem[],
  min = 3,
  max = 6,
  excludeIds?: Iterable<string>,
): CuratedLibraryItem[] {
  const excluded = new Set(excludeIds ?? []);
  const basePool = pool.length >= min ? pool : CURATED_LIBRARY;
  const shuffle = (list: CuratedLibraryItem[]) =>
    [...list].sort(() => Math.random() - 0.5);

  const unseenInPool = shuffle(basePool.filter((item) => !excluded.has(item.id)));
  const count = Math.floor(Math.random() * (max - min + 1)) + min;

  if (unseenInPool.length >= count) {
    return unseenInPool.slice(0, count);
  }

  if (unseenInPool.length >= min) {
    return unseenInPool;
  }

  // Fallback: complete remaining slots with unseen items from full library, then remaining pool items
  const pickedIds = new Set(unseenInPool.map((i) => i.id));
  const unseenGlobal = shuffle(
    CURATED_LIBRARY.filter((item) => !excluded.has(item.id) && !pickedIds.has(item.id)),
  );
  const combined = [...unseenInPool, ...unseenGlobal];
  if (combined.length >= min) {
    return combined.slice(0, Math.min(combined.length, count));
  }

  const fallbackSeen = shuffle(basePool.filter((item) => !pickedIds.has(item.id)));
  return [...combined, ...fallbackSeen].slice(0, Math.min(basePool.length, count));
}
