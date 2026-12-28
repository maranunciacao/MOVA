import type { BoardItemFrame, BoardItemType, GoalCategory } from '../types/mova';

export interface InspirationLibraryItem {
  id: string;
  type: BoardItemType;
  frame?: BoardItemFrame;
  category: GoalCategory;
  title: string;
  content: string;
  image_url?: string;
  card_bg: string;
}

export const CURATED_INSPIRATION_IMAGES = {
  manhaCalma: '/src/assets/images/vision_board_hero_1798400247999.jpg',
  carreiraMesa: '/src/assets/images/goal_career_editorial_1798400247955.jpg',
  financasPaz: '/src/assets/images/goal_finance_editorial_1798400248958.jpg',
  estudosMesa: '/src/assets/images/inspo_estudos_1798402680290.jpg',
  casaPropria: '/src/assets/images/inspo_casa_propria_1798401679162.jpg',
  viagensCosta: '/src/assets/images/inspo_viagens_1798401677792.jpg',
  amorFamilia: '/src/assets/images/inspo_amor_familia_1798401681008.jpg',
  autocuidadoSpa: '/src/assets/images/inspo_autocuidado_1798401679001.jpg',
  morarForaVaranda: '/src/assets/images/inspo_morar_fora_1798401679009.jpg',
  carroPlanejado: '/src/assets/images/mova_fin_carro_1798459468905.jpg',
  carroChaves: '/src/assets/images/mova_fin_carro_chaves_1798461464345.jpg',
  economiaDinheiro: '/src/assets/images/mova_economia_dinheiro_1798462737770.jpg',
  reformaCasa: '/src/assets/images/mova_reforma_casa_1798462736954.jpg',
  finPlanejamento: '/src/assets/images/photo_finance_planning_1798404383562.jpg',
  finInvest: '/src/assets/images/mova_fin_invest_chart_clean_1798406116972.jpg',
  finSerasa: '/src/assets/images/mova_fin_clean_1798404995069.jpg',
  casEntregaChaves: '/src/assets/images/mova_cas_entrega_chaves_clean_1798406359877.jpg',
  estEspec: '/src/assets/images/photo_career_specialization_1798404372191.jpg',
  estCert: '/src/assets/images/mova_est_cert_1798405007828.jpg',
  estLivros: '/src/assets/images/mova_est_livros_1798406226122.jpg',
  estConcurso: '/src/assets/images/mova_est_exam_1798405009901.jpg',
  carCargo: '/src/assets/images/mova_car_new_role_1798404994601.jpg',
  carPromocao: '/src/assets/images/photo_career_leadership_1798404371742.jpg',
  carHomeOffice: '/src/assets/images/mova_home_office_1798461751930.jpg',
  viaTrem: '/src/assets/images/photo_scenic_train_1798404371085.jpg',
  viaAviao: '/src/assets/images/photo_airplane_window_1798404370092.jpg',
  amoDialogo: '/src/assets/images/mova_amo_bridge_1798405025250.jpg',
  sauFitness: '/src/assets/images/mova_sau_fitness_1798405009649.jpg',
  sauConsulta: '/src/assets/images/mova_sau_consulta_1798406547643.jpg',
  extPassaporte: '/src/assets/images/photo_abroad_passport_1798404386351.jpg',
  extVisto: '/src/assets/images/mova_ext_visa_1798405025562.jpg',
} as const;

export const INSPIRATION_LIBRARY: InspirationLibraryItem[] = [
  // Viagens
  {
    id: 'lib_viagens_img',
    type: 'image',
    frame: 'polaroid',
    category: 'Viagens',
    title: 'Café olhando o mar',
    content: 'Novos horizontes, pausas lentas e memórias inesquecíveis.',
    image_url: CURATED_INSPIRATION_IMAGES.viagensCosta,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_viagens_stk',
    type: 'sticker',
    frame: 'sticker',
    category: 'Viagens',
    title: 'Destino marcado',
    content: 'Mais carimbos, menos pressa',
    card_bg: '#E8D5D0',
  },
  {
    id: 'lib_viagens_aff',
    type: 'affirmation',
    category: 'Viagens',
    title: 'Mundo de possibilidades',
    content: 'Eu reservo tempo e espaço para conhecer lugares que renovam minha alma.',
    card_bg: '#FAF6F2',
  },

  // Carreira
  {
    id: 'lib_carreira_img',
    type: 'image',
    frame: 'polaroid',
    category: 'Carreira',
    title: 'Trabalho com propósito',
    content: 'Um espaço focado para criar projetos dos quais me orgulho.',
    image_url: CURATED_INSPIRATION_IMAGES.carreiraMesa,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_carreira_stk',
    type: 'sticker',
    frame: 'sticker',
    category: 'Carreira',
    title: 'Foco no essencial',
    content: 'Crescimento com leveza',
    card_bg: '#F5EAE7',
  },
  {
    id: 'lib_carreira_aff',
    type: 'affirmation',
    category: 'Carreira',
    title: 'Meu ritmo, meu brilho',
    content: 'Meu talento abre as portas certas e honro o meu tempo ao crescer.',
    card_bg: '#FAF6F2',
  },

  // Finanças
  {
    id: 'lib_financas_img',
    type: 'image',
    frame: 'polaroid',
    category: 'Finanças',
    title: 'Clareza financeira',
    content: 'Escolhas conscientes que constroem segurança e liberdade.',
    image_url: CURATED_INSPIRATION_IMAGES.financasPaz,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_financas_stk',
    type: 'sticker',
    frame: 'sticker',
    category: 'Finanças',
    title: 'Reserva feita',
    content: 'Paz & abundância',
    card_bg: '#E8D5D0',
  },
  {
    id: 'lib_financas_aff',
    type: 'affirmation',
    category: 'Finanças',
    title: 'Tranquilidade no bolso',
    content: 'Organizo meu dinheiro com clareza para investir no meu futuro.',
    card_bg: '#FFFFFF',
  },

  // Estudos
  {
    id: 'lib_estudos_img',
    type: 'image',
    frame: 'polaroid',
    category: 'Estudos',
    title: 'Estudo com constância',
    content: 'Curiosidade, foco diário e portas que se abrem com o conhecimento.',
    image_url: CURATED_INSPIRATION_IMAGES.estudosMesa,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_estudos_stk',
    type: 'sticker',
    frame: 'sticker',
    category: 'Estudos',
    title: '30 min por dia',
    content: 'Evolução constante',
    card_bg: '#F5EAE7',
  },
  {
    id: 'lib_estudos_aff',
    type: 'affirmation',
    category: 'Estudos',
    title: 'Mente em expansão',
    content: 'Cada página lida e cada aula concluída me aproximam de quem quero ser.',
    card_bg: '#FAF6F2',
  },

  // Casa própria
  {
    id: 'lib_casa_img',
    type: 'image',
    frame: 'polaroid',
    category: 'Casa própria',
    title: 'Meu refúgio cheio de luz',
    content: 'Canto acolhedor com sol da manhã, plantas e paz.',
    image_url: CURATED_INSPIRATION_IMAGES.casaPropria,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_casa_stk',
    type: 'sticker',
    frame: 'sticker',
    category: 'Casa própria',
    title: 'Lar doce lar',
    content: 'Chaves na mão',
    card_bg: '#FAF6F2',
  },

  // Saúde e autocuidado
  {
    id: 'lib_saude_img_1',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    title: 'Manhãs com calma',
    content: 'Começar o dia presente, antes da pressa.',
    image_url: CURATED_INSPIRATION_IMAGES.manhaCalma,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_saude_img_2',
    type: 'image',
    frame: 'polaroid',
    category: 'Saúde e autocuidado',
    title: 'Ritual de autocuidado',
    content: 'Pausas reais para cuidar do corpo e descansar a mente.',
    image_url: CURATED_INSPIRATION_IMAGES.autocuidadoSpa,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_saude_stk',
    type: 'sticker',
    frame: 'sticker',
    category: 'Saúde e autocuidado',
    title: 'Um passo de cada vez',
    content: 'Gentileza comigo',
    card_bg: '#F5EAE7',
  },

  // Amor e família
  {
    id: 'lib_amor_img',
    type: 'image',
    frame: 'polaroid',
    category: 'Amor e família',
    title: 'Mesa cheia de afeto',
    content: 'Domingos longos, risadas verdadeiras e presença inteira.',
    image_url: CURATED_INSPIRATION_IMAGES.amorFamilia,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_amor_stk',
    type: 'sticker',
    frame: 'sticker',
    category: 'Amor e família',
    title: 'Amor que acolhe',
    content: 'Presença inteira',
    card_bg: '#E8D5D0',
  },

  // Morar fora
  {
    id: 'lib_morar_img',
    type: 'image',
    frame: 'polaroid',
    category: 'Morar fora',
    title: 'Nova janela para o mundo',
    content: 'Viver a experiência de chamar outra cidade de lar.',
    image_url: CURATED_INSPIRATION_IMAGES.morarForaVaranda,
    card_bg: '#FFFFFF',
  },
  {
    id: 'lib_morar_stk',
    type: 'sticker',
    frame: 'sticker',
    category: 'Morar fora',
    title: 'Coragem para ir',
    content: 'Nova cidade, nova história',
    card_bg: '#F5EAE7',
  },
];

export const CATEGORY_DEFAULT_IMAGES: Record<GoalCategory, string> = {
  Carreira: CURATED_INSPIRATION_IMAGES.carreiraMesa,
  Finanças: CURATED_INSPIRATION_IMAGES.financasPaz,
  Estudos: CURATED_INSPIRATION_IMAGES.estudosMesa,
  'Casa própria': CURATED_INSPIRATION_IMAGES.casaPropria,
  Viagens: CURATED_INSPIRATION_IMAGES.viagensCosta,
  'Amor e família': CURATED_INSPIRATION_IMAGES.amorFamilia,
  'Saúde e autocuidado': CURATED_INSPIRATION_IMAGES.autocuidadoSpa,
  'Morar fora': CURATED_INSPIRATION_IMAGES.morarForaVaranda,
};

export interface GoalSuggestionTemplate {
  id: string;
  category: GoalCategory;
  title: string;
  description: string;
  completion_criteria?: string;
  next_15min_step?: string;
  priority: 'low' | 'medium' | 'high';
  steps: string[];
  board_item: {
    title: string;
    content: string;
    image_url: string;
    card_bg: string;
  };
}

export const FINANCIAL_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  {
    id: 'sug_fin_reserva',
    category: 'Finanças',
    title: 'Construir reserva de emergência',
    description:
      'Guardar 3 a 6 meses de gastos essenciais em uma aplicação segura e com liquidez diária.',
    priority: 'high',
    steps: [
      'Calcular meus gastos essenciais mensais',
      'Definir a meta entre 3 e 6 meses de despesas',
      'Separar um valor automático todo mês',
    ],
    board_item: {
      title: 'Reserva de emergência',
      content: 'Segurança e tranquilidade para imprevistos.',
      image_url: CURATED_INSPIRATION_IMAGES.finPlanejamento,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_fin_investir',
    category: 'Finanças',
    title: 'Começar a investir',
    description:
      'Dar os primeiros passos em Tesouro Selic, CDB de liquidez diária, fundos ou ETFs com constância.',
    priority: 'high',
    steps: [
      'Estudar Tesouro Selic, CDB de liquidez diária, fundos e ETFs',
      'Escolher uma corretora ou banco sem taxa de custódia',
      'Realizar meu primeiro aporte mensal confortável',
    ],
    board_item: {
      title: 'Primeiros investimentos',
      content: 'Tesouro Selic, CDB diário, fundos e ETFs.',
      image_url: CURATED_INSPIRATION_IMAGES.finInvest,
      card_bg: '#FAF6F2',
    },
  },
  {
    id: 'sug_fin_dividas',
    category: 'Finanças',
    title: 'Quitar dívidas e organizar o orçamento mensal',
    description:
      'Mapear contas, renegociar juros altos e equilibrar o orçamento mensal com clareza e paz.',
    priority: 'high',
    steps: [
      'Listar todas as dívidas, prazos e juros atuais',
      'Priorizar a quitação das parcelas mais caras',
      'Definir um teto realista para gastos mensais',
    ],
    board_item: {
      title: 'Orçamento em paz',
      content: 'Contas organizadas e mente tranquila todo mês.',
      image_url: CURATED_INSPIRATION_IMAGES.finSerasa,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_fin_fundo_sonho',
    category: 'Finanças',
    title: 'Criar fundo para viagem ou casa própria',
    description:
      'Separar uma caixinha dedicada aos meus grandes sonhos de curto, médio ou longo prazo.',
    priority: 'medium',
    steps: [
      'Escolher o objetivo principal (viagem ou casa própria)',
      'Estimar o valor total e o prazo desejado',
      'Criar uma reserva separada com aporte mensal fixo',
    ],
    board_item: {
      title: 'Fundo dos meus sonhos',
      content: 'Cada aporte aproxima minha viagem ou casa própria.',
      image_url: CURATED_INSPIRATION_IMAGES.casEntregaChaves,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_fin_carro',
    category: 'Finanças',
    title: 'Automóvel',
    description:
      'Escolher o carro ideal para o uso real, comparar à vista vs. financiamento/consórcio, calcular IPVA/seguro/manutenção no orçamento, checar vistoria cautelar e fechar transferência.',
    priority: 'high',
    steps: [
      'Definir orçamento e entrada',
      'Comparar modelos e custos fixos',
      'Fazer vistoria cautelar',
      'Negociar contrato e transferir no Detran',
      'Contratar seguro',
    ],
    board_item: {
      title: 'Meu próximo carro',
      content: 'Escolha consciente, custos claros e autonomia no meu ritmo.',
      image_url: CURATED_INSPIRATION_IMAGES.carroPlanejado,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_fin_compra_automovel',
    category: 'Finanças',
    title: 'Compra de automóvel',
    description: 'Planejar entrada, custos fixos e escolha segura do meu carro.',
    completion_criteria:
      'Carro escolhido, vistoriado, pago/financiado dentro do orçamento e transferido para o meu nome.',
    next_15min_step:
      'Definir valor máximo de entrada e teto de parcela mensal sem comprometer a reserva.',
    priority: 'high',
    steps: [
      'Definir orçamento total (entrada, parcelas, seguro, IPVA e manutenção)',
      'Comparar modelos, consumo e simular à vista vs. financiamento/consórcio',
      'Fazer test-drive e contratar vistoria cautelar antes de fechar',
      'Assinar contrato, concluir transferência no Detran (ATPV-e) e ativar seguro',
    ],
    board_item: {
      title: 'Conquista do carro',
      content: 'Chaves na mão, orçamento leve e autonomia.',
      image_url: CURATED_INSPIRATION_IMAGES.carroChaves,
      card_bg: '#FAF7F4',
    },
  },
];

export const STUDY_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  {
    id: 'sug_est_pos',
    category: 'Estudos',
    title: 'Concluir pós-graduação, MBA ou certificação profissional',
    description:
      'Aprofundar meus conhecimentos e conquistar uma formação estratégica para minha carreira.',
    priority: 'high',
    steps: [
      'Pesquisar cursos, grade e investimento necessário',
      'Reservar blocos semanais fixos na agenda para estudar',
      'Concluir módulos, projetos práticos e avaliação final',
    ],
    board_item: {
      title: 'Pós, MBA ou certificação',
      content: 'Aprofundando meu conhecimento com propósito.',
      image_url: CURATED_INSPIRATION_IMAGES.estEspec,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_est_idioma',
    category: 'Estudos',
    title: 'Atingir fluência em inglês ou outro idioma',
    description:
      'Praticar escuta, leitura e conversação regularmente para ganhar confiança no idioma.',
    priority: 'high',
    steps: [
      'Definir meu nível atual e o idioma prioritário',
      'Praticar 20 minutos diários (áudio, leitura ou aula)',
      'Agendar conversações semanais para destravar a fala',
    ],
    board_item: {
      title: 'Fluência em novo idioma',
      content: 'Mais liberdade para aprender, trabalhar e viajar.',
      image_url: CURATED_INSPIRATION_IMAGES.estCert,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_est_rotina',
    category: 'Estudos',
    title: 'Montar rotina de leitura e estudo (ex.: 30 min por dia)',
    description:
      'Construir o hábito leve e constante de aprender um pouco todos os dias sem sobrecarga.',
    priority: 'medium',
    steps: [
      'Escolher o melhor horário do dia para 30 minutos de foco',
      'Separar uma lista de livros ou temas prioritários',
      'Registrar aprendizados rápidos no diário semanal',
    ],
    board_item: {
      title: '30 min de estudo diário',
      content: 'Constância tranquila transforma minha jornada.',
      image_url: CURATED_INSPIRATION_IMAGES.estLivros,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_est_concurso',
    category: 'Estudos',
    title: 'Preparar-se para concurso público, exame ou residência',
    description:
      'Organizar edital, cronograma de revisões e simulados com disciplina e cuidado com a saúde.',
    priority: 'high',
    steps: [
      'Ler o edital e mapear disciplinas com maior peso',
      'Montar cronograma realista de teoria e revisão',
      'Fazer simulados periódicos e ajustar pontos fracos',
    ],
    board_item: {
      title: 'Foco na aprovação',
      content: 'Um ciclo por vez, com disciplina e gentileza.',
      image_url: CURATED_INSPIRATION_IMAGES.estConcurso,
      card_bg: '#FAF6F2',
    },
  },
];

export const CAREER_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  {
    id: 'sug_car_transicao',
    category: 'Carreira',
    title: 'Planejar transição de área com segurança',
    description:
      'Explorar uma nova atuação profissional com clareza, networking intencional e plano de transição.',
    priority: 'high',
    steps: [
      'Mapear habilidades transferíveis e áreas de interesse',
      'Conversar com profissionais que já atuam na nova área',
      'Montar plano trimestral de estudos e candidaturas',
    ],
    board_item: {
      title: 'Nova fase profissional',
      content: 'Coragem e planejamento para uma nova direção.',
      image_url: CURATED_INSPIRATION_IMAGES.carCargo,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_car_lideranca',
    category: 'Carreira',
    title: 'Conquistar promoção ou posição de liderança',
    description:
      'Desenvolver visão estratégica, comunicação clara e protagonismo nos projetos de maior impacto.',
    priority: 'high',
    steps: [
      'Alinhar expectativas de crescimento com a liderança',
      'Documentar entregas, resultados e impactos do ano',
      'Assumir um projeto estratégico para ampliar visibilidade',
    ],
    board_item: {
      title: 'Crescimento e liderança',
      content: 'Evoluindo com presença, clareza e propósito.',
      image_url: CURATED_INSPIRATION_IMAGES.carPromocao,
      card_bg: '#FAF6F2',
    },
  },
  {
    id: 'sug_car_portfolio',
    category: 'Carreira',
    title: 'Lançar portfólio ou projeto autoral',
    description:
      'Tirar do papel uma ideia própria ou atualizar seu portfólio para atrair novas oportunidades.',
    priority: 'medium',
    steps: [
      'Selecionar os 3 principais projetos ou ideia central',
      'Estruturar a apresentação visual e os textos-chave',
      'Publicar a primeira versão e compartilhar com sua rede',
    ],
    board_item: {
      title: 'Meu projeto autoral',
      content: 'Dando vida ao trabalho que me dá orgulho.',
      image_url: CURATED_INSPIRATION_IMAGES.carHomeOffice,
      card_bg: '#FFFFFF',
    },
  },
];

export const HOME_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  {
    id: 'sug_casa_entrada',
    category: 'Casa própria',
    title: 'Juntar entrada do meu imóvel',
    description:
      'Organizar aportes mensais e pesquisar opções de financiamento para conquistar as chaves do lar.',
    priority: 'high',
    steps: [
      'Definir faixa de valor do imóvel e meta de entrada',
      'Simular condições de financiamento e uso do FGTS',
      'Automatizar depósito mensal na reserva da casa',
    ],
    board_item: {
      title: 'Chaves na mão',
      content: 'Um passo mais perto do meu próprio lar.',
      image_url: CURATED_INSPIRATION_IMAGES.economiaDinheiro,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_casa_reforma',
    category: 'Casa própria',
    title: 'Organizar e reformar ambientes por etapas',
    description:
      'Renovar a casa com leveza, priorizando um cômodo por vez sem pesar no orçamento mensal.',
    priority: 'medium',
    steps: [
      'Listar prioridades de organização e pequenos reparos',
      'Definir orçamento realista para o primeiro ambiente',
      'Reunir referências e agendar execução por etapas',
    ],
    board_item: {
      title: 'Casa com a minha cara',
      content: 'Aconchego, luz natural e escolhas com intenção.',
      image_url: CURATED_INSPIRATION_IMAGES.reformaCasa,
      card_bg: '#FAF6F2',
    },
  },
];

export const TRAVEL_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  {
    id: 'sug_via_nacional',
    category: 'Viagens',
    title: 'Realizar viagem nacional planejada',
    description:
      'Escolher um destino no Brasil para descansar, viver novas experiências e criar boas memórias.',
    priority: 'medium',
    steps: [
      'Definir destino, melhor época e duração da viagem',
      'Orçar passagens, hospedagem e passeios principais',
      'Reservar com antecedência acompanhando promoções',
    ],
    board_item: {
      title: 'Viagem pelo Brasil',
      content: 'Pausa necessária para respirar novos ares.',
      image_url: CURATED_INSPIRATION_IMAGES.viaTrem,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_via_internacional',
    category: 'Viagens',
    title: 'Criar fundo para viagem internacional',
    description:
      'Planejar com calma a documentação, o câmbio e a reserva mensal para explorar um novo país.',
    priority: 'medium',
    steps: [
      'Estimar custos de voo, estadia, seguro e passeios',
      'Separar valor mensal e acompanhar câmbio gradualmente',
      'Conferir validade de passaporte e vistos necessários',
    ],
    board_item: {
      title: 'Próximo carimbo',
      content: 'Novos horizontes construídos mês a mês.',
      image_url: CURATED_INSPIRATION_IMAGES.viaAviao,
      card_bg: '#FFFFFF',
    },
  },
];

export const FAMILY_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  {
    id: 'sug_fam_rituais',
    category: 'Amor e família',
    title: 'Criar rituais semanais de conexão',
    description:
      'Separar momentos simples e presentes para nutrir vínculos afetivos longe das telas.',
    priority: 'medium',
    steps: [
      'Escolher um dia fixo na semana para um momento a dois ou em família',
      'Planejar programas leves (café, caminhada ou jantar)',
      'Desconectar do celular durante esses encontros',
    ],
    board_item: {
      title: 'Rituais de afeto',
      content: 'Presença inteira nos momentos que importam.',
      image_url: CURATED_INSPIRATION_IMAGES.amoDialogo,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_fam_tempo',
    category: 'Amor e família',
    title: 'Viver mais tempo de qualidade em família',
    description:
      'Aproximar quem você ama com encontros intencionais, celebrações simples e escuta verdadeira.',
    priority: 'medium',
    steps: [
      'Agendar almoços ou ligações mensais com pessoas queridas',
      'Organizar uma data especial ou pequeno passeio juntos',
      'Registrar memórias e gratidão desses encontros no diário',
    ],
    board_item: {
      title: 'Mesa cheia de amor',
      content: 'Risadas, cuidado e tempo bem compartilhado.',
      image_url: CURATED_INSPIRATION_IMAGES.amorFamilia,
      card_bg: '#FAF6F2',
    },
  },
];

export const HEALTH_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  {
    id: 'sug_sau_sono_movimento',
    category: 'Saúde e autocuidado',
    title: 'Consolidar rotina de sono e movimento',
    description:
      'Cuidar da energia diária com noites mais restauradoras e atividade física gentil e constante.',
    priority: 'high',
    steps: [
      'Definir horário regular para desacelerar e dormir',
      'Escolher uma atividade física prazerosa (3x por semana)',
      'Acompanhar disposição e pausas ao longo do mês',
    ],
    board_item: {
      title: 'Corpo em equilíbrio',
      content: 'Sono sereno, movimento gentil e mais vitalidade.',
      image_url: CURATED_INSPIRATION_IMAGES.sauFitness,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_sau_checkup',
    category: 'Saúde e autocuidado',
    title: 'Fazer check-up e acompanhamento preventivo',
    description:
      'Colocar exames e consultas em dia para cuidar da saúde física e mental com prevenção.',
    priority: 'high',
    steps: [
      'Listar consultas e exames anuais pendentes',
      'Agendar os primeiros horários com calma no calendário',
      'Revisar resultados e definir cuidados contínuos',
    ],
    board_item: {
      title: 'Cuidado preventivo',
      content: 'Estar bem por inteiro é minha prioridade.',
      image_url: CURATED_INSPIRATION_IMAGES.sauConsulta,
      card_bg: '#FFFFFF',
    },
  },
];

export const ABROAD_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  {
    id: 'sug_ext_financeiro',
    category: 'Morar fora',
    title: 'Planejamento financeiro de mudança para o exterior',
    description:
      'Mapear custo de vida, reserva de instalação e câmbio para realizar a mudança com segurança.',
    priority: 'high',
    steps: [
      'Pesquisar custo de vida mensal na cidade escolhida',
      'Definir reserva inicial para moradia e primeiros meses',
      'Estabelecer meta mensal de economia em moeda forte',
    ],
    board_item: {
      title: 'Vida em outro país',
      content: 'Planejamento financeiro para voar com segurança.',
      image_url: CURATED_INSPIRATION_IMAGES.extPassaporte,
      card_bg: '#FFFFFF',
    },
  },
  {
    id: 'sug_ext_docs',
    category: 'Morar fora',
    title: 'Organizar documentação e adaptação cultural',
    description:
      'Preparar vistos, traduções e rede de apoio para uma chegada tranquila na nova cidade.',
    priority: 'high',
    steps: [
      'Conferir exigências de visto, passaporte e traduções',
      'Organizar pasta digital e física com documentos essenciais',
      'Conectar-se com comunidades locais e estudar a rotina do país',
    ],
    board_item: {
      title: 'Nova cidade, novo lar',
      content: 'Coragem, organização e abertura para o novo.',
      image_url: CURATED_INSPIRATION_IMAGES.extVisto,
      card_bg: '#FAF6F2',
    },
  },
];

export const GOAL_SUGGESTIONS_BY_CATEGORY: Record<GoalCategory, GoalSuggestionTemplate[]> = {
  Finanças: FINANCIAL_GOAL_SUGGESTIONS,
  Estudos: STUDY_GOAL_SUGGESTIONS,
  Carreira: CAREER_GOAL_SUGGESTIONS,
  'Casa própria': HOME_GOAL_SUGGESTIONS,
  Viagens: TRAVEL_GOAL_SUGGESTIONS,
  'Amor e família': FAMILY_GOAL_SUGGESTIONS,
  'Saúde e autocuidado': HEALTH_GOAL_SUGGESTIONS,
  'Morar fora': ABROAD_GOAL_SUGGESTIONS,
};

export const ALL_GOAL_SUGGESTIONS: GoalSuggestionTemplate[] = [
  ...FINANCIAL_GOAL_SUGGESTIONS,
  ...STUDY_GOAL_SUGGESTIONS,
  ...CAREER_GOAL_SUGGESTIONS,
  ...HOME_GOAL_SUGGESTIONS,
  ...TRAVEL_GOAL_SUGGESTIONS,
  ...FAMILY_GOAL_SUGGESTIONS,
  ...HEALTH_GOAL_SUGGESTIONS,
  ...ABROAD_GOAL_SUGGESTIONS,
];

export const CAR_PURCHASE_ROADMAP = {
  label: 'Roteiro: Compra de automóvel',
  steps: [
    'Definir orçamento total (entrada, parcelas, seguro, IPVA e manutenção)',
    'Comparar modelos, consumo e simular à vista vs. financiamento/consórcio',
    'Fazer test-drive e contratar vistoria cautelar antes de fechar',
    'Assinar contrato, concluir transferência no Detran (ATPV-e) e ativar seguro',
  ],
};

function normalizeForMatch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function getSuggestedRoadmapForGoal(
  goalTitle: string,
  category: GoalCategory,
): { label: string; steps: string[] } {
  const normalizedTitle = normalizeForMatch(goalTitle);
  if (/\b(carro|automovel|veiculo|auto|suv|sedan|hatch)\b/.test(normalizedTitle)) {
    return CAR_PURCHASE_ROADMAP;
  }

  const categorySuggestions = GOAL_SUGGESTIONS_BY_CATEGORY[category] ?? [];
  const exactMatch = categorySuggestions.find(
    (s) => normalizeForMatch(s.title) === normalizedTitle,
  );
  if (exactMatch) {
    return { label: `Roteiro: ${exactMatch.title}`, steps: exactMatch.steps };
  }

  const partialMatch = ALL_GOAL_SUGGESTIONS.find((s) => {
    const sugNorm = normalizeForMatch(s.title);
    const words = normalizedTitle.split(/\s+/).filter((w) => w.length >= 4);
    return words.some((w) => sugNorm.includes(w));
  });
  if (partialMatch) {
    return { label: `Roteiro: ${partialMatch.title}`, steps: partialMatch.steps };
  }

  const fallback = categorySuggestions[0];
  if (fallback) {
    return { label: `Roteiro de ${category}`, steps: fallback.steps };
  }

  return CAR_PURCHASE_ROADMAP;
}

export function pickSurpriseItems(
  pool: InspirationLibraryItem[],
  min = 3,
  max = 6,
): InspirationLibraryItem[] {
  const source = pool.length >= min ? pool : INSPIRATION_LIBRARY;
  const shuffled = [...source].sort(() => Math.random() - 0.5);
  const count = Math.min(
    shuffled.length,
    Math.floor(Math.random() * (max - min + 1)) + min,
  );
  const images = shuffled.filter((item) => item.type === 'image');
  const others = shuffled.filter((item) => item.type !== 'image');
  const result: InspirationLibraryItem[] = [];

  for (const img of images) {
    if (result.length < Math.min(count, Math.max(2, count - 2))) {
      result.push(img);
    }
  }
  for (const other of others) {
    if (result.length < count) {
      result.push(other);
    }
  }
  for (const remaining of shuffled) {
    if (result.length >= count) break;
    if (!result.some((r) => r.id === remaining.id)) {
      result.push(remaining);
    }
  }

  return result;
}
