import { ENABLE_PREMIUM_PAYWALL } from '../config/appConfig';
import { GOAL_CATEGORIES } from '../types/mova';
import type {
  BillingCycle,
  BoardItem,
  BoardItemFrame,
  BoardItemType,
  BoardMode,
  BoardTemplate,
  Goal,
  GoalCategory,
  GoalStatus,
  GoalStep,
  JournalEntry,
  JournalMood,
  MicroActionLog,
  MovaDatabase,
  PlanTier,
  User,
  VisionBoard,
  WeeklyReview,
} from '../types/mova';

const STORAGE_KEY = 'mova_app_db_v1';
const SCHEMA_VERSION = 7;

export const FREE_PLAN_LIMITS = {
  maxBoards: 1,
  maxGoals: 5,
} as const;

export const EDITORIAL_ASSETS = {
  visionBoardHero: '/src/assets/images/vision_board_hero_1798400247999.jpg',
  careerCard: '/src/assets/images/goal_career_editorial_1798400247955.jpg',
  financeCard: '/src/assets/images/goal_finance_editorial_1798400248958.jpg',
} as const;

export const BOARD_BACKGROUND_SWATCHES = [
  { id: 'sand', label: 'Areia', hex: '#F5EFE9' },
  { id: 'linen', label: 'Linho', hex: '#FFFFFF' },
  { id: 'blush', label: 'Blush', hex: '#F2E4E1' },
  { id: 'rose', label: 'Rosa Suave', hex: '#E8D5D0' },
  { id: 'mauve', label: 'Malva', hex: '#EFE9EC' },
  { id: 'stone', label: 'Pedra', hex: '#ECE9E4' },
] as const;

export const CARD_TONE_SWATCHES = [
  { label: 'Branco', hex: '#FFFFFF' },
  { label: 'Creme', hex: '#FAF6F2' },
  { label: 'Blush', hex: '#F5EAE7' },
  { label: 'Rosa', hex: '#E8D5D0' },
] as const;

export const DEFAULT_USER_ID = 'usr_mova_primary';
export const DEFAULT_BOARD_ID = 'vb_mova_2027';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeCategory(value: string): GoalCategory {
  if (GOAL_CATEGORIES.includes(value as GoalCategory)) {
    return value as GoalCategory;
  }
  if (value === 'Bem-estar') return 'Saúde e autocuidado';
  if (value === 'Relações') return 'Amor e família';
  if (value === 'Pessoal') return 'Saúde e autocuidado';
  return 'Carreira';
}

function defaultSlotForIndex(index: number): { x: number; y: number; w: number; h: number } {
  const cols = 3;
  const col = index % cols;
  const row = Math.floor(index / cols);
  const w = 29;
  const h = 38;
  const gapX = 3.5;
  const gapY = 5;
  return {
    x: clamp(3 + col * (w + gapX), 2, 68),
    y: clamp(6 + row * (h + gapY), 4, 58),
    w,
    h,
  };
}

export function computeTemplateLayout(
  items: BoardItem[],
  template: BoardTemplate,
): BoardItem[] {
  if (items.length === 0) return items;

  const sorted = [...items]
    .sort((a, b) => a.position_order - b.position_order)
    .map((item) => ({ ...item, is_featured: false, featured_restore: undefined }));

  if (template === 'grid') {
    const count = sorted.length;
    const cols = count <= 2 ? 2 : 3;
    const rows = Math.max(1, Math.ceil(count / cols));
    const padX = 4;
    const padY = 6;
    const gapX = 3;
    const gapY = 4;
    const w = (100 - padX * 2 - gapX * (cols - 1)) / cols;
    const h = Math.min(42, (100 - padY * 2 - gapY * (rows - 1)) / rows);

    return sorted.map((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      return {
        ...item,
        x: Number((padX + col * (w + gapX)).toFixed(2)),
        y: Number((padY + row * (h + gapY)).toFixed(2)),
        w: Number(w.toFixed(2)),
        h: Number(h.toFixed(2)),
        z_index: idx + 1,
        updated_at: nowIso(),
      };
    });
  }

  if (template === 'editorial') {
    const slots = [
      { x: 4, y: 8, w: 46, h: 66 },
      { x: 53, y: 8, w: 43, h: 31 },
      { x: 53, y: 43, w: 43, h: 31 },
      { x: 4, y: 77, w: 29, h: 20 },
      { x: 35.5, y: 77, w: 29, h: 20 },
      { x: 67, y: 77, w: 29, h: 20 },
    ];
    return sorted.map((item, idx) => {
      const slot = slots[idx] ?? defaultSlotForIndex(idx);
      return {
        ...item,
        x: slot.x,
        y: slot.y,
        w: slot.w,
        h: slot.h,
        z_index: idx + 1,
        updated_at: nowIso(),
      };
    });
  }

  if (template === 'focus') {
    const slots = [
      { x: 29, y: 18, w: 42, h: 60 },
      { x: 3, y: 10, w: 23, h: 36 },
      { x: 74, y: 10, w: 23, h: 36 },
      { x: 3, y: 51, w: 23, h: 36 },
      { x: 74, y: 51, w: 23, h: 36 },
      { x: 35, y: 81, w: 30, h: 16 },
    ];
    return sorted.map((item, idx) => {
      const slot = slots[idx] ?? defaultSlotForIndex(idx);
      return {
        ...item,
        x: slot.x,
        y: slot.y,
        w: slot.w,
        h: slot.h,
        z_index: idx === 0 ? sorted.length + 2 : idx + 1,
        updated_at: nowIso(),
      };
    });
  }

  if (template === 'scrapbook') {
    const scrapbookSlots = [
      { x: 4, y: 10, w: 32, h: 42, r: -4 },
      { x: 34, y: 7, w: 30, h: 40, r: 3 },
      { x: 64, y: 11, w: 31, h: 42, r: -2 },
      { x: 9, y: 49, w: 29, h: 40, r: 4 },
      { x: 39, y: 50, w: 30, h: 40, r: -3 },
      { x: 67, y: 51, w: 28, h: 38, r: 2.5 },
    ];
    return sorted.map((item, idx) => {
      const slot = scrapbookSlots[idx % scrapbookSlots.length];
      const jitterX = idx >= 6 ? ((idx * 7) % 12) - 4 : 0;
      const jitterY = idx >= 6 ? ((idx * 5) % 10) - 4 : 0;
      return {
        ...item,
        x: clamp(slot.x + jitterX, 2, 70),
        y: clamp(slot.y + jitterY, 5, 58),
        w: slot.w,
        h: slot.h,
        rotation: slot.r,
        z_index: idx + 1,
        updated_at: nowIso(),
      };
    });
  }

  const organicSlots = [
    { x: 4, y: 7, w: 34, h: 44, r: -1.5 },
    { x: 42, y: 11, w: 28, h: 38, r: 1.5 },
    { x: 72, y: 6, w: 25, h: 42, r: -1 },
    { x: 8, y: 54, w: 30, h: 38, r: 1 },
    { x: 43, y: 52, w: 31, h: 40, r: -1.5 },
    { x: 75, y: 52, w: 22, h: 38, r: 2 },
  ];
  return sorted.map((item, idx) => {
    const slot = organicSlots[idx] ?? { ...defaultSlotForIndex(idx), r: 0 };
    return {
      ...item,
      x: slot.x,
      y: slot.y,
      w: slot.w,
      h: slot.h,
      rotation: slot.r,
      z_index: idx + 1,
      updated_at: nowIso(),
    };
  });
}

export function createSeedDatabase(): MovaDatabase {
  const timestamp = nowIso();

  const user: User = {
    id: DEFAULT_USER_ID,
    name: 'Marcela',
    email: '',
    avatar_url: null,
    intention_phrase: 'Um passo de cada vez. Uma vida com intenção.',
    focus_year: 2027,
    plan: 'free',
    billing_cycle: 'annual',
    quarter_focus_areas: ['Carreira', 'Finanças', 'Saúde e autocuidado'],
    monthly_no_items: [],
    created_at: timestamp,
    updated_at: timestamp,
  };

  const visionBoard: VisionBoard = {
    id: DEFAULT_BOARD_ID,
    user_id: user.id,
    title: 'Free Vision Board',
    subtitle: 'Um espaço livre para colar sonhos, fotos e inspirações sem prazo.',
    year: 2027,
    mode: 'free',
    theme: 'linen',
    background_color: '#F5EFE9',
    template: 'scrapbook',
    created_at: timestamp,
    updated_at: timestamp,
  };

  const goals: Goal[] = [
    {
      id: 'goal_career_seed_1',
      user_id: user.id,
      category: 'Carreira',
      title: 'Fortalecer meu posicionamento profissional',
      description: 'Organizar portfólio, projetos prioritários e próximos passos de crescimento com leveza.',
      target_date: '2027-06-30',
      status: 'in_progress',
      priority: 'high',
      created_at: timestamp,
      updated_at: timestamp,
      completed_at: null,
    },
    {
      id: 'goal_finance_seed_1',
      user_id: user.id,
      category: 'Finanças',
      title: 'Construir reserva de emergência',
      description:
        'Guardar 3 a 6 meses de gastos essenciais em uma aplicação segura e com liquidez diária.',
      target_date: '2027-12-15',
      status: 'not_started',
      priority: 'high',
      board_item_id: null,
      created_at: timestamp,
      updated_at: timestamp,
      completed_at: null,
    },
    {
      id: 'goal_finance_seed_2',
      user_id: user.id,
      category: 'Finanças',
      title: 'Começar a investir',
      description:
        'Dar os primeiros passos em Tesouro Selic, CDB de liquidez diária, fundos ou ETFs com constância.',
      target_date: '2027-08-30',
      status: 'not_started',
      priority: 'medium',
      board_item_id: null,
      created_at: timestamp,
      updated_at: timestamp,
      completed_at: null,
    },
    {
      id: 'goal_finance_seed_3',
      user_id: user.id,
      category: 'Finanças',
      title: 'Quitar dívidas e organizar o orçamento mensal',
      description:
        'Mapear contas, renegociar juros altos e equilibrar o orçamento mensal com clareza e paz.',
      target_date: '2027-09-30',
      status: 'not_started',
      priority: 'high',
      board_item_id: null,
      created_at: timestamp,
      updated_at: timestamp,
      completed_at: null,
    },
  ];

  const goalSteps: GoalStep[] = [
    {
      id: 'step_career_1',
      goal_id: 'goal_career_seed_1',
      user_id: user.id,
      title: 'Listar 3 habilidades que quero aprofundar neste ciclo',
      is_completed: false,
      position_order: 0,
      created_at: timestamp,
      completed_at: null,
    },
    {
      id: 'step_career_2',
      goal_id: 'goal_career_seed_1',
      user_id: user.id,
      title: 'Atualizar resumo profissional e projetos em destaque',
      is_completed: false,
      position_order: 1,
      created_at: timestamp,
      completed_at: null,
    },
    {
      id: 'step_finance_1',
      goal_id: 'goal_finance_seed_1',
      user_id: user.id,
      title: 'Calcular meu custo de vida mensal essencial (meta: 6 meses)',
      is_completed: false,
      position_order: 0,
      created_at: timestamp,
      completed_at: null,
    },
    {
      id: 'step_finance_2',
      goal_id: 'goal_finance_seed_1',
      user_id: user.id,
      title: 'Definir um valor mensal realista para a reserva',
      is_completed: false,
      position_order: 1,
      created_at: timestamp,
      completed_at: null,
    },
    {
      id: 'step_finance_inv_1',
      goal_id: 'goal_finance_seed_2',
      user_id: user.id,
      title: 'Estudar Tesouro Selic, CDB de liquidez diária e ETFs',
      is_completed: false,
      position_order: 0,
      created_at: timestamp,
      completed_at: null,
    },
    {
      id: 'step_finance_inv_2',
      goal_id: 'goal_finance_seed_2',
      user_id: user.id,
      title: 'Fazer meu primeiro aporte mensal',
      is_completed: false,
      position_order: 1,
      created_at: timestamp,
      completed_at: null,
    },
    {
      id: 'step_finance_div_1',
      goal_id: 'goal_finance_seed_3',
      user_id: user.id,
      title: 'Listar todas as dívidas e gastos fixos do mês',
      is_completed: false,
      position_order: 0,
      created_at: timestamp,
      completed_at: null,
    },
    {
      id: 'step_finance_div_2',
      goal_id: 'goal_finance_seed_3',
      user_id: user.id,
      title: 'Priorizar parcelas com juros mais altos',
      is_completed: false,
      position_order: 1,
      created_at: timestamp,
      completed_at: null,
    },
  ];

  return {
    schema_version: SCHEMA_VERSION,
    active_user_id: user.id,
    active_board_id: visionBoard.id,
    is_authenticated: true,
    favorite_item_ids: [],
    users: [user],
    vision_boards: [visionBoard],
    board_items: [],
    goals,
    goal_steps: goalSteps,
    journal_entries: [],
    weekly_reviews: [],
    micro_action_logs: [],
  };
}

function normalizeDatabase(raw: MovaDatabase): MovaDatabase {
  const users: User[] = raw.users.map((u) => ({
    ...u,
    plan: u.plan === 'premium' ? 'premium' : 'free',
    billing_cycle: u.billing_cycle === 'monthly' ? 'monthly' : 'annual',
    quarter_focus_areas: Array.isArray(u.quarter_focus_areas)
      ? u.quarter_focus_areas
          .map((cat) => normalizeCategory(cat))
          .filter((cat, idx, arr) => arr.indexOf(cat) === idx)
          .slice(0, 3)
      : [],
    monthly_no_items: Array.isArray(u.monthly_no_items)
      ? u.monthly_no_items.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : [],
  }));

  const visionBoards: VisionBoard[] = raw.vision_boards.map((board) => ({
    ...board,
    mode: board.mode === 'guided' ? 'guided' : 'free',
    background_color:
      typeof board.background_color === 'string' && board.background_color
        ? board.background_color
        : '#F5EFE9',
    template:
      board.template === 'freeform' ||
      board.template === 'grid' ||
      board.template === 'editorial' ||
      board.template === 'focus' ||
      board.template === 'scrapbook'
        ? board.template
        : 'scrapbook',
  }));

  const boardItems: BoardItem[] = raw.board_items.map((item, idx) => {
    const slot = defaultSlotForIndex(idx);
    return {
      ...item,
      category: normalizeCategory(item.category),
      fallback_url: typeof item.fallback_url === 'string' ? item.fallback_url : null,
      ai_prompt: typeof item.ai_prompt === 'string' ? item.ai_prompt : null,
      locked: Boolean(item.locked),
      is_private: Boolean(item.is_private),
      x: typeof item.x === 'number' && Number.isFinite(item.x) ? item.x : slot.x,
      y: typeof item.y === 'number' && Number.isFinite(item.y) ? item.y : slot.y,
      w: typeof item.w === 'number' && Number.isFinite(item.w) ? item.w : slot.w,
      h: typeof item.h === 'number' && Number.isFinite(item.h) ? item.h : slot.h,
      rotation:
        typeof item.rotation === 'number' && Number.isFinite(item.rotation)
          ? item.rotation
          : 0,
      z_index:
        typeof item.z_index === 'number' && Number.isFinite(item.z_index)
          ? item.z_index
          : idx + 1,
      card_bg:
        typeof item.card_bg === 'string' && item.card_bg ? item.card_bg : '#FFFFFF',
    };
  });

  const goals: Goal[] = raw.goals.map((g) => {
    const renamedTitle =
      g.title === 'Construir reserva de tranquilidade'
        ? 'Construir reserva de emergência'
        : g.title === 'Quitar dívidas / organizar o orçamento'
          ? 'Quitar dívidas e organizar o orçamento mensal'
          : g.title;

    const updatedDescription =
      g.title === 'Construir reserva de tranquilidade' &&
      (g.description.includes('Acompanhar entradas e despesas') ||
        g.description.includes('equivalente a 6 meses'))
        ? 'Guardar 3 a 6 meses de gastos essenciais em uma aplicação segura e com liquidez diária.'
        : g.description;

    return {
      ...g,
      title: renamedTitle,
      description: updatedDescription,
      category: normalizeCategory(g.category),
      board_item_id:
        typeof g.board_item_id === 'string' &&
        boardItems.some((item) => item.id === g.board_item_id)
          ? g.board_item_id
          : null,
      priority:
        g.priority === 'low' || g.priority === 'medium' || g.priority === 'high'
          ? g.priority
          : 'medium',
      progress_mode: g.progress_mode === 'numeric' ? 'numeric' : 'steps',
      target_value:
        typeof g.target_value === 'number' && Number.isFinite(g.target_value) && g.target_value > 0
          ? g.target_value
          : null,
      current_value:
        typeof g.current_value === 'number' && Number.isFinite(g.current_value) && g.current_value >= 0
          ? g.current_value
          : 0,
      value_unit: typeof g.value_unit === 'string' ? g.value_unit : '',
      completion_criteria:
        typeof g.completion_criteria === 'string' ? g.completion_criteria : '',
      next_15min_step: typeof g.next_15min_step === 'string' ? g.next_15min_step : '',
      is_private: Boolean(g.is_private),
      reminder_offsets: Array.isArray(g.reminder_offsets)
        ? g.reminder_offsets.filter((n): n is number => typeof n === 'number' && n >= 0)
        : [7, 1, 0],
    };
  });

  const journalEntries: JournalEntry[] = raw.journal_entries.map((entry) => ({
    ...entry,
    affirmation: typeof entry.affirmation === 'string' ? entry.affirmation : '',
  }));

  const activeUserId =
    raw.active_user_id && users.some((u) => u.id === raw.active_user_id)
      ? raw.active_user_id
      : users[0].id;

  const activeBoardId =
    raw.active_board_id && visionBoards.some((b) => b.id === raw.active_board_id)
      ? raw.active_board_id
      : visionBoards[0]?.id ?? null;

  return {
    ...raw,
    schema_version: SCHEMA_VERSION,
    active_user_id: activeUserId,
    active_board_id: activeBoardId,
    is_authenticated: typeof raw.is_authenticated === 'boolean' ? raw.is_authenticated : true,
    favorite_item_ids: Array.isArray(raw.favorite_item_ids)
      ? raw.favorite_item_ids.filter((id): id is string => typeof id === 'string')
      : [],
    users,
    vision_boards: visionBoards,
    board_items: boardItems,
    goals,
    journal_entries: journalEntries,
    weekly_reviews: Array.isArray(raw.weekly_reviews) ? raw.weekly_reviews : [],
    micro_action_logs: Array.isArray(raw.micro_action_logs) ? raw.micro_action_logs : [],
  };
}

function isValidDatabase(value: unknown): value is MovaDatabase {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    Array.isArray(candidate.users) &&
    candidate.users.length > 0 &&
    Array.isArray(candidate.vision_boards) &&
    Array.isArray(candidate.board_items) &&
    Array.isArray(candidate.goals) &&
    Array.isArray(candidate.goal_steps) &&
    Array.isArray(candidate.journal_entries)
  );
}

export function loadDatabase(): MovaDatabase {
  if (typeof window === 'undefined') {
    return createSeedDatabase();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidDatabase(parsed)) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }

    const normalized = normalizeDatabase(parsed);
    if (parsed.schema_version !== SCHEMA_VERSION) {
      saveDatabase(normalized);
    }
    return normalized;
  } catch {
    return createSeedDatabase();
  }
}

export function saveDatabase(db: MovaDatabase): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

export function resetDatabase(): MovaDatabase {
  const seed = createSeedDatabase();
  saveDatabase(seed);
  return seed;
}

export function deleteAllUserData(): MovaDatabase {
  if (typeof window !== 'undefined') {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('mova_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.localStorage.removeItem(key));
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage removal errors
    }
    try {
      window.sessionStorage.clear();
    } catch {
      // ignore session storage errors
    }
  }

  const timestamp = nowIso();
  const emptyUser: User = {
    id: DEFAULT_USER_ID,
    name: '',
    email: '',
    avatar_url: null,
    intention_phrase: 'Um passo de cada vez. Uma vida com intenção.',
    focus_year: new Date().getFullYear() + 1,
    plan: 'free',
    billing_cycle: 'annual',
    quarter_focus_areas: [],
    monthly_no_items: [],
    created_at: timestamp,
    updated_at: timestamp,
  };

  const emptyBoard: VisionBoard = {
    id: DEFAULT_BOARD_ID,
    user_id: emptyUser.id,
    title: 'Meu Vision Board',
    subtitle: 'Um espaço livre para colar sonhos, fotos e inspirações no seu ritmo.',
    year: emptyUser.focus_year,
    mode: 'free',
    theme: 'linen',
    background_color: '#F5EFE9',
    template: 'scrapbook',
    created_at: timestamp,
    updated_at: timestamp,
  };

  // Keep localStorage clean until the user actively starts again
  return {
    schema_version: SCHEMA_VERSION,
    active_user_id: emptyUser.id,
    active_board_id: emptyBoard.id,
    is_authenticated: false,
    favorite_item_ids: [],
    users: [emptyUser],
    vision_boards: [emptyBoard],
    board_items: [],
    goals: [],
    goal_steps: [],
    journal_entries: [],
    weekly_reviews: [],
    micro_action_logs: [],
  };
}

export function exportDatabaseJson(db: MovaDatabase): string {
  return JSON.stringify(db, null, 2);
}

export function importDatabaseJson(
  rawJson: string,
): { ok: true; db: MovaDatabase } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isValidDatabase(parsed)) {
      return {
        ok: false,
        error: 'O arquivo não parece ser um backup válido do MOVA.',
      };
    }
    const normalized = normalizeDatabase(parsed);
    saveDatabase(normalized);
    return { ok: true, db: normalized };
  } catch {
    return {
      ok: false,
      error: 'Não foi possível ler o arquivo JSON. Verifique se ele está íntegro.',
    };
  }
}

export function toggleFavoriteLibraryItem(db: MovaDatabase, libItemId: string): MovaDatabase {
  const current = db.favorite_item_ids ?? [];
  const next = current.includes(libItemId)
    ? current.filter((id) => id !== libItemId)
    : [...current, libItemId];
  const nextDb: MovaDatabase = {
    ...db,
    favorite_item_ids: next,
  };
  saveDatabase(nextDb);
  return nextDb;
}

/* ---------- Users & Local Access ---------- */

export function getActiveUser(db: MovaDatabase): User {
  return db.users.find((u) => u.id === db.active_user_id) ?? db.users[0];
}

export function isPremiumUser(user: User): boolean {
  if (!ENABLE_PREMIUM_PAYWALL) return true;
  return user.plan === 'premium';
}

export function updateUser(
  db: MovaDatabase,
  updates: Partial<
    Pick<
      User,
      | 'name'
      | 'email'
      | 'avatar_url'
      | 'intention_phrase'
      | 'focus_year'
      | 'plan'
      | 'billing_cycle'
      | 'privacy_mask_enabled'
      | 'quarter_focus_areas'
      | 'monthly_no_items'
    >
  >,
): MovaDatabase {
  const current = getActiveUser(db);
  const nextUser: User = {
    ...current,
    ...updates,
    updated_at: nowIso(),
  };

  const nextDb: MovaDatabase = {
    ...db,
    users: db.users.map((u) => (u.id === current.id ? nextUser : u)),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function setUserPlan(
  db: MovaDatabase,
  plan: PlanTier,
  billingCycle?: BillingCycle,
): MovaDatabase {
  const current = getActiveUser(db);
  return updateUser(db, {
    plan,
    billing_cycle: billingCycle ?? current.billing_cycle,
  });
}

export function signUpDemoUser(
  db: MovaDatabase,
  input: { name: string; email: string; focus_year?: number },
): MovaDatabase {
  const timestamp = nowIso();
  const cleanEmail = input.email.trim().toLowerCase();
  const existing = db.users.find((u) => u.email.toLowerCase() === cleanEmail && cleanEmail);

  if (existing) {
    const updated: User = {
      ...existing,
      name: input.name.trim() || existing.name,
      focus_year: input.focus_year ?? existing.focus_year,
      updated_at: timestamp,
    };
    const nextDb: MovaDatabase = {
      ...db,
      active_user_id: existing.id,
      is_authenticated: true,
      users: db.users.map((u) => (u.id === existing.id ? updated : u)),
    };
    saveDatabase(nextDb);
    return nextDb;
  }

  // In single-device demo mode, preserve the existing workspace boards/goals while welcoming the new profile
  const current = getActiveUser(db);
  const updated: User = {
    ...current,
    name: input.name.trim() || 'Visitante',
    email: cleanEmail,
    focus_year: input.focus_year ?? current.focus_year,
    updated_at: timestamp,
  };

  const nextDb: MovaDatabase = {
    ...db,
    active_user_id: updated.id,
    is_authenticated: true,
    users: db.users.map((u) => (u.id === updated.id ? updated : u)),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function loginDemoUser(db: MovaDatabase, email?: string): MovaDatabase {
  const cleanEmail = email?.trim().toLowerCase() ?? '';
  const match = cleanEmail
    ? db.users.find((u) => u.email.toLowerCase() === cleanEmail)
    : undefined;
  const target = match ?? getActiveUser(db);

  const nextDb: MovaDatabase = {
    ...db,
    active_user_id: target.id,
    is_authenticated: true,
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function loginFirebaseUser(
  db: MovaDatabase,
  input: {
    name?: string;
    email?: string;
    avatar_url?: string | null;
    focus_year?: number;
  },
): MovaDatabase {
  const timestamp = nowIso();
  const current = getActiveUser(db);
  const nextName = input.name?.trim() || current.name || 'Visitante';
  const nextEmail = input.email?.trim().toLowerCase() ?? current.email;
  const isLocalCustomAvatar = Boolean(current.avatar_url?.startsWith('data:'));
  const nextAvatar = isLocalCustomAvatar
    ? current.avatar_url
    : (input.avatar_url ?? current.avatar_url);

  const updated: User = {
    ...current,
    name: nextName,
    email: nextEmail,
    avatar_url: nextAvatar,
    focus_year:
      typeof input.focus_year === 'number' && Number.isFinite(input.focus_year)
        ? input.focus_year
        : current.focus_year,
    updated_at: timestamp,
  };

  const nextDb: MovaDatabase = {
    ...db,
    active_user_id: updated.id,
    is_authenticated: true,
    users: db.users.map((u) => (u.id === updated.id ? updated : u)),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function logoutDemoUser(db: MovaDatabase): MovaDatabase {
  const nextDb: MovaDatabase = {
    ...db,
    is_authenticated: false,
  };
  saveDatabase(nextDb);
  return nextDb;
}

/* ---------- Vision Boards & Board Items ---------- */

export function getPrimaryVisionBoard(db: MovaDatabase): VisionBoard {
  return (
    db.vision_boards.find((b) => b.id === db.active_board_id) ?? db.vision_boards[0]
  );
}

export function getItemsForBoard(db: MovaDatabase, boardId: string): BoardItem[] {
  return db.board_items.filter((item) => item.board_id === boardId);
}

export function setActiveVisionBoard(db: MovaDatabase, boardId: string): MovaDatabase {
  if (!db.vision_boards.some((b) => b.id === boardId)) return db;
  const nextDb: MovaDatabase = {
    ...db,
    active_board_id: boardId,
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function createVisionBoard(
  db: MovaDatabase,
  input: {
    title: string;
    subtitle?: string;
    year?: number;
    mode?: BoardMode;
    background_color?: string;
  },
): MovaDatabase {
  const user = getActiveUser(db);
  const timestamp = nowIso();
  const boardId = createId('vb');
  const mode: BoardMode = input.mode ?? 'free';

  const newBoard: VisionBoard = {
    id: boardId,
    user_id: user.id,
    title: input.title.trim() || (mode === 'free' ? 'Free Vision Board' : `Vision Board ${user.focus_year}`),
    subtitle:
      input.subtitle?.trim() ||
      (mode === 'free'
        ? 'Colagem livre de referências e afirmações, sem prazo obrigatório.'
        : 'Um novo espaço para visualizar seus próximos passos.'),
    year: input.year ?? user.focus_year,
    mode,
    theme: 'linen',
    background_color: input.background_color ?? '#F5EFE9',
    template: mode === 'free' ? 'scrapbook' : 'editorial',
    created_at: timestamp,
    updated_at: timestamp,
  };

  const nextDb: MovaDatabase = {
    ...db,
    active_board_id: boardId,
    vision_boards: [...db.vision_boards, newBoard],
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function deleteVisionBoard(db: MovaDatabase, boardId: string): MovaDatabase {
  if (db.vision_boards.length <= 1) return db;
  const remaining = db.vision_boards.filter((b) => b.id !== boardId);
  const nextActiveId =
    db.active_board_id === boardId ? remaining[0].id : db.active_board_id;

  const nextDb: MovaDatabase = {
    ...db,
    active_board_id: nextActiveId,
    vision_boards: remaining,
    board_items: db.board_items.filter((item) => item.board_id !== boardId),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function updateVisionBoard(
  db: MovaDatabase,
  boardId: string,
  updates: Partial<
    Pick<
      VisionBoard,
      'title' | 'subtitle' | 'year' | 'mode' | 'theme' | 'background_color' | 'template'
    >
  >,
): MovaDatabase {
  const nextDb: MovaDatabase = {
    ...db,
    vision_boards: db.vision_boards.map((board) =>
      board.id === boardId ? { ...board, ...updates, updated_at: nowIso() } : board,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export interface CreateBoardItemInput {
  id?: string;
  type: BoardItemType;
  frame?: BoardItemFrame;
  category: GoalCategory;
  title: string;
  content: string;
  image_url?: string | null;
  fallback_url?: string | null;
  ai_prompt?: string | null;
  source_library_id?: string | null;
  locked?: boolean;
  is_private?: boolean;
  aspect?: 'portrait' | 'landscape' | 'square';
  card_bg?: string;
  rotation?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  z_index?: number;
}

export function addBoardItem(db: MovaDatabase, input: CreateBoardItemInput): MovaDatabase {
  const user = getActiveUser(db);
  const board = getPrimaryVisionBoard(db);
  const timestamp = nowIso();
  const boardItems = getItemsForBoard(db, board.id);
  const nextIndex = boardItems.length;
  const maxZ = boardItems.reduce((acc, item) => Math.max(acc, item.z_index || 1), 1);
  const slot = defaultSlotForIndex(nextIndex);

  const naturalTilt =
    input.rotation !== undefined
      ? input.rotation
      : board.mode === 'free' || board.template === 'scrapbook'
        ? Math.round(((nextIndex % 5) - 2) * 2)
        : 0;

  const isSticker = input.type === 'sticker' || input.frame === 'sticker';
  const defaultW = input.w ?? (isSticker ? 23 : input.type === 'image' ? 30 : 28);
  const defaultH = input.h ?? (isSticker ? 26 : input.type === 'image' ? 42 : 34);

  const newItem: BoardItem = {
    id: input.id ?? createId('item'),
    board_id: board.id,
    user_id: user.id,
    type: input.type,
    frame:
      input.frame ??
      (isSticker
        ? 'sticker'
        : input.type === 'image' && (board.template === 'scrapbook' || board.template === 'freeform')
          ? 'polaroid'
          : 'clean'),
    category: input.category,
    title: input.title.trim(),
    content: input.content.trim(),
    image_url: input.image_url?.trim() || null,
    fallback_url: input.fallback_url?.trim() || null,
    ai_prompt: input.ai_prompt?.trim() || null,
    source_library_id: input.source_library_id?.trim() || null,
    locked: Boolean(input.locked),
    is_private: Boolean(input.is_private),
    position_order: nextIndex,
    aspect: input.aspect ?? 'square',
    x: input.x !== undefined ? clamp(input.x, 2, 100 - defaultW - 2) : slot.x,
    y: input.y !== undefined ? clamp(input.y, 6, 100 - defaultH - 4) : slot.y,
    w: defaultW,
    h: defaultH,
    rotation: naturalTilt,
    z_index: Math.max(maxZ + 1, input.z_index ?? 0),
    card_bg: input.card_bg ?? '#FFFFFF',
    created_at: timestamp,
    updated_at: timestamp,
  };

  const shouldKeepExactPos =
    input.x !== undefined ||
    input.y !== undefined ||
    board.template === 'freeform' ||
    board.template === 'scrapbook';

  const nextBoardItems = shouldKeepExactPos
    ? [...boardItems, newItem]
    : computeTemplateLayout([...boardItems, newItem], board.template);

  const otherItems = db.board_items.filter((i) => i.board_id !== board.id);

  const nextDb: MovaDatabase = {
    ...db,
    vision_boards: db.vision_boards.map((b) =>
      b.id === board.id ? { ...b, updated_at: timestamp } : b,
    ),
    board_items: [...otherItems, ...nextBoardItems],
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function addBoardItemsBatch(
  db: MovaDatabase,
  inputs: CreateBoardItemInput[],
  template: BoardTemplate,
  replaceExisting = false,
): MovaDatabase {
  const user = getActiveUser(db);
  const board = getPrimaryVisionBoard(db);
  const timestamp = nowIso();
  const baseItems = replaceExisting ? [] : getItemsForBoard(db, board.id);

  const created: BoardItem[] = inputs.map((input, idx) => {
    const slot = defaultSlotForIndex(baseItems.length + idx);
    const isSticker = input.type === 'sticker' || input.frame === 'sticker';
    const tilt =
      input.rotation !== undefined ? input.rotation : Math.round(((idx % 5) - 2) * 2.2);
    return {
      id: createId('item'),
      board_id: board.id,
      user_id: user.id,
      type: input.type,
      frame:
        input.frame ??
        (isSticker
          ? 'sticker'
          : input.type === 'image' && (template === 'scrapbook' || template === 'freeform')
            ? 'polaroid'
            : 'clean'),
      category: input.category,
      title: input.title.trim(),
      content: input.content.trim(),
      image_url: input.image_url?.trim() || null,
      fallback_url: input.fallback_url?.trim() || null,
      ai_prompt: input.ai_prompt?.trim() || null,
      source_library_id: input.source_library_id?.trim() || null,
      locked: Boolean(input.locked),
      is_private: Boolean(input.is_private),
      position_order: baseItems.length + idx,
      aspect: input.aspect ?? 'square',
      x: slot.x,
      y: slot.y,
      w: isSticker ? 23 : slot.w,
      h: isSticker ? 26 : slot.h,
      rotation: tilt,
      z_index: baseItems.length + idx + 1,
      card_bg: input.card_bg ?? '#FFFFFF',
      created_at: timestamp,
      updated_at: timestamp,
    };
  });

  const combined = computeTemplateLayout([...baseItems, ...created], template);
  const otherItems = db.board_items.filter((i) => i.board_id !== board.id);

  const nextDb: MovaDatabase = {
    ...db,
    vision_boards: db.vision_boards.map((b) =>
      b.id === board.id ? { ...b, template, updated_at: timestamp } : b,
    ),
    board_items: [...otherItems, ...combined],
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function applyBoardTemplate(db: MovaDatabase, template: BoardTemplate): MovaDatabase {
  const board = getPrimaryVisionBoard(db);
  const timestamp = nowIso();
  const boardItems = getItemsForBoard(db, board.id);
  const otherItems = db.board_items.filter((i) => i.board_id !== board.id);
  const relaidOut = computeTemplateLayout(boardItems, template);

  const nextDb: MovaDatabase = {
    ...db,
    vision_boards: db.vision_boards.map((b) =>
      b.id === board.id ? { ...b, template, updated_at: timestamp } : b,
    ),
    board_items: [...otherItems, ...relaidOut],
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function updateBoardItemLayout(
  db: MovaDatabase,
  itemId: string,
  layout: Partial<
    Pick<
      BoardItem,
      'x' | 'y' | 'w' | 'h' | 'rotation' | 'z_index' | 'is_featured' | 'featured_restore'
    >
  >,
  switchToFreeform = false,
): MovaDatabase {
  const board = getPrimaryVisionBoard(db);
  const timestamp = nowIso();

  const nextDb: MovaDatabase = {
    ...db,
    vision_boards: switchToFreeform
      ? db.vision_boards.map((b) =>
          b.id === board.id ? { ...b, template: 'freeform', updated_at: timestamp } : b,
        )
      : db.vision_boards,
    board_items: db.board_items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            x: layout.x !== undefined ? clamp(layout.x, 0, 86) : item.x,
            y: layout.y !== undefined ? clamp(layout.y, 0, 86) : item.y,
            w: layout.w !== undefined ? clamp(layout.w, 16, 88) : item.w,
            h: layout.h !== undefined ? clamp(layout.h, 14, 86) : item.h,
            rotation:
              layout.rotation !== undefined ? clamp(layout.rotation, -25, 25) : item.rotation,
            z_index: layout.z_index !== undefined ? layout.z_index : item.z_index,
            is_featured:
              'is_featured' in layout ? layout.is_featured : item.is_featured,
            featured_restore:
              'featured_restore' in layout ? layout.featured_restore : item.featured_restore,
            updated_at: timestamp,
          }
        : item,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function updateBoardItemDetails(
  db: MovaDatabase,
  itemId: string,
  updates: Partial<
    Pick<BoardItem, 'title' | 'content' | 'category' | 'card_bg' | 'locked' | 'is_private'>
  >,
): MovaDatabase {
  const timestamp = nowIso();
  const nextDb: MovaDatabase = {
    ...db,
    board_items: db.board_items.map((item) =>
      item.id === itemId ? { ...item, ...updates, updated_at: timestamp } : item,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function toggleBoardItemLock(db: MovaDatabase, itemId: string): MovaDatabase {
  const timestamp = nowIso();
  const nextDb: MovaDatabase = {
    ...db,
    board_items: db.board_items.map((item) =>
      item.id === itemId ? { ...item, locked: !item.locked, updated_at: timestamp } : item,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function toggleBoardItemPrivacy(db: MovaDatabase, itemId: string): MovaDatabase {
  const timestamp = nowIso();
  const nextDb: MovaDatabase = {
    ...db,
    board_items: db.board_items.map((item) =>
      item.id === itemId
        ? { ...item, is_private: !item.is_private, updated_at: timestamp }
        : item,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function restoreBoardItemsSnapshot(
  db: MovaDatabase,
  boardId: string,
  snapshotItems: BoardItem[],
): MovaDatabase {
  const timestamp = nowIso();
  const otherItems = db.board_items.filter((i) => i.board_id !== boardId);
  const nextDb: MovaDatabase = {
    ...db,
    vision_boards: db.vision_boards.map((b) =>
      b.id === boardId ? { ...b, updated_at: timestamp } : b,
    ),
    board_items: [...otherItems, ...snapshotItems],
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function bringBoardItemToFront(db: MovaDatabase, itemId: string): MovaDatabase {
  const board = getPrimaryVisionBoard(db);
  const boardItems = getItemsForBoard(db, board.id);
  const maxZ = boardItems.reduce((acc, item) => Math.max(acc, item.z_index || 1), 0);
  return updateBoardItemLayout(db, itemId, { z_index: maxZ + 1 });
}

export function sendBoardItemToBack(db: MovaDatabase, itemId: string): MovaDatabase {
  const board = getPrimaryVisionBoard(db);
  const boardItems = getItemsForBoard(db, board.id);
  const targetZ = boardItems.find((i) => i.id === itemId)?.z_index ?? 1;
  const nextDb: MovaDatabase = {
    ...db,
    board_items: db.board_items.map((item) => {
      if (item.board_id !== board.id) return item;
      if (item.id === itemId) return { ...item, z_index: 1, updated_at: nowIso() };
      return {
        ...item,
        z_index: (item.z_index || 1) < targetZ ? (item.z_index || 1) + 1 : item.z_index || 2,
      };
    }),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function deleteBoardItem(db: MovaDatabase, itemId: string): MovaDatabase {
  const nextDb: MovaDatabase = {
    ...db,
    board_items: db.board_items.filter((item) => item.id !== itemId),
    goals: db.goals.map((goal) =>
      goal.board_item_id === itemId ? { ...goal, board_item_id: null } : goal,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

/* ---------- Goals & Goal Steps ---------- */

export interface CreateGoalInput {
  category: GoalCategory;
  title: string;
  description: string;
  completion_criteria?: string;
  next_15min_step?: string;
  is_private?: boolean;
  reminder_offsets?: number[];
  target_date?: string | null;
  priority?: 'low' | 'medium' | 'high';
  board_item_id?: string | null;
  progress_mode?: 'steps' | 'numeric';
  target_value?: number | null;
  current_value?: number | null;
  value_unit?: string;
  initial_steps?: string[];
}

export function addGoal(db: MovaDatabase, input: CreateGoalInput): MovaDatabase {
  const user = getActiveUser(db);
  const timestamp = nowIso();
  const goalId = createId('goal');

  const isNumeric = input.progress_mode === 'numeric' && (input.target_value ?? 0) > 0;
  const currentVal = Math.max(0, Number(input.current_value ?? 0));
  const targetVal = isNumeric ? Number(input.target_value) : null;
  const autoCompleted = isNumeric && targetVal !== null && currentVal >= targetVal;

  const newGoal: Goal = {
    id: goalId,
    user_id: user.id,
    category: input.category,
    title: input.title.trim(),
    description: input.description.trim(),
    completion_criteria: input.completion_criteria?.trim() ?? '',
    next_15min_step: input.next_15min_step?.trim() ?? '',
    is_private: Boolean(input.is_private),
    reminder_offsets: Array.isArray(input.reminder_offsets) ? input.reminder_offsets : [7, 1, 0],
    target_date: input.target_date || null,
    status: autoCompleted ? 'completed' : isNumeric && currentVal > 0 ? 'in_progress' : 'not_started',
    priority: input.priority ?? 'medium',
    board_item_id: input.board_item_id ?? null,
    progress_mode: isNumeric ? 'numeric' : 'steps',
    target_value: targetVal,
    current_value: currentVal,
    value_unit: input.value_unit?.trim() ?? '',
    created_at: timestamp,
    updated_at: timestamp,
    completed_at: autoCompleted ? timestamp : null,
  };

  const newSteps: GoalStep[] = (input.initial_steps ?? [])
    .map((s) => s.trim())
    .filter(Boolean)
    .map((title, index) => ({
      id: createId('step'),
      goal_id: goalId,
      user_id: user.id,
      title,
      is_completed: false,
      position_order: index,
      created_at: timestamp,
      completed_at: null,
    }));

  const nextDb: MovaDatabase = {
    ...db,
    goals: [newGoal, ...db.goals],
    goal_steps: [...db.goal_steps, ...newSteps],
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function addGoalWithBoardItem(
  db: MovaDatabase,
  goalInput: CreateGoalInput,
  boardItemInput: CreateBoardItemInput,
): MovaDatabase {
  const user = getActiveUser(db);
  const board = getPrimaryVisionBoard(db);
  const timestamp = nowIso();
  const boardItems = getItemsForBoard(db, board.id);
  const nextIndex = boardItems.length;
  const maxZ = boardItems.reduce((acc, item) => Math.max(acc, item.z_index || 1), 0);
  const slot = defaultSlotForIndex(nextIndex);
  const boardItemId = createId('item');

  const newBoardItem: BoardItem = {
    id: boardItemId,
    board_id: board.id,
    user_id: user.id,
    type: boardItemInput.type,
    frame: boardItemInput.frame ?? 'polaroid',
    category: boardItemInput.category,
    title: boardItemInput.title.trim(),
    content: boardItemInput.content.trim(),
    image_url: boardItemInput.image_url?.trim() || null,
    fallback_url: boardItemInput.fallback_url?.trim() || null,
    ai_prompt: boardItemInput.ai_prompt?.trim() || null,
    locked: Boolean(boardItemInput.locked),
    is_private: Boolean(boardItemInput.is_private),
    position_order: nextIndex,
    aspect: boardItemInput.aspect ?? 'landscape',
    x: boardItemInput.x !== undefined ? clamp(boardItemInput.x, 1, 70) : slot.x,
    y: boardItemInput.y !== undefined ? clamp(boardItemInput.y, 4, 58) : slot.y,
    w: 30,
    h: 42,
    rotation:
      boardItemInput.rotation !== undefined
        ? boardItemInput.rotation
        : Math.round(((nextIndex % 5) - 2) * 2.5),
    z_index: maxZ + 1,
    card_bg: boardItemInput.card_bg ?? '#FFFFFF',
    created_at: timestamp,
    updated_at: timestamp,
  };

  const nextBoardItems =
    board.template === 'scrapbook' || board.template === 'freeform'
      ? [...boardItems, newBoardItem]
      : computeTemplateLayout([...boardItems, newBoardItem], board.template);

  const otherItems = db.board_items.filter((i) => i.board_id !== board.id);

  const dbWithBoardItem: MovaDatabase = {
    ...db,
    vision_boards: db.vision_boards.map((b) =>
      b.id === board.id ? { ...b, updated_at: timestamp } : b,
    ),
    board_items: [...otherItems, ...nextBoardItems],
  };

  return addGoal(dbWithBoardItem, {
    ...goalInput,
    board_item_id: boardItemId,
  });
}

export function updateGoal(
  db: MovaDatabase,
  goalId: string,
  updates: Partial<
    Pick<
      Goal,
      | 'category'
      | 'title'
      | 'description'
      | 'target_date'
      | 'priority'
      | 'board_item_id'
      | 'progress_mode'
      | 'target_value'
      | 'current_value'
      | 'value_unit'
      | 'completion_criteria'
      | 'next_15min_step'
      | 'is_private'
      | 'reminder_offsets'
    >
  >,
): MovaDatabase {
  const timestamp = nowIso();
  const nextDb: MovaDatabase = {
    ...db,
    goals: db.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      const merged: Goal = { ...goal, ...updates, updated_at: timestamp };
      if (
        merged.progress_mode === 'numeric' &&
        (merged.target_value ?? 0) > 0 &&
        merged.status !== 'paused'
      ) {
        const cur = Math.max(0, Number(merged.current_value ?? 0));
        const tgt = Number(merged.target_value);
        merged.current_value = cur;
        if (cur >= tgt) {
          merged.status = 'completed';
          merged.completed_at = merged.completed_at ?? timestamp;
        } else if (cur > 0) {
          merged.status = 'in_progress';
          merged.completed_at = null;
        } else if (merged.status === 'completed') {
          merged.status = 'not_started';
          merged.completed_at = null;
        }
      }
      return merged;
    }),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function updateGoalNumericProgress(
  db: MovaDatabase,
  goalId: string,
  currentValue: number,
): MovaDatabase {
  const safeValue = Math.max(0, Number.isFinite(currentValue) ? currentValue : 0);
  return updateGoal(db, goalId, { current_value: safeValue });
}

export function setGoalStatus(db: MovaDatabase, goalId: string, status: GoalStatus): MovaDatabase {
  const timestamp = nowIso();
  const nextDb: MovaDatabase = {
    ...db,
    goals: db.goals.map((goal) =>
      goal.id === goalId
        ? {
            ...goal,
            status,
            updated_at: timestamp,
            completed_at: status === 'completed' ? timestamp : null,
          }
        : goal,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function deleteGoal(db: MovaDatabase, goalId: string): MovaDatabase {
  const nextDb: MovaDatabase = {
    ...db,
    goals: db.goals.filter((goal) => goal.id !== goalId),
    goal_steps: db.goal_steps.filter((step) => step.goal_id !== goalId),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function addGoalStep(db: MovaDatabase, goalId: string, title: string): MovaDatabase {
  const cleanTitle = title.trim();
  if (!cleanTitle) return db;

  const user = getActiveUser(db);
  const existingSteps = db.goal_steps.filter((s) => s.goal_id === goalId);
  const timestamp = nowIso();

  const newStep: GoalStep = {
    id: createId('step'),
    goal_id: goalId,
    user_id: user.id,
    title: cleanTitle,
    is_completed: false,
    position_order: existingSteps.length,
    created_at: timestamp,
    completed_at: null,
  };

  const nextDb: MovaDatabase = {
    ...db,
    goal_steps: [...db.goal_steps, newStep],
    goals: db.goals.map((goal) =>
      goal.id === goalId ? { ...goal, updated_at: timestamp } : goal,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function toggleGoalStep(db: MovaDatabase, stepId: string): MovaDatabase {
  const timestamp = nowIso();
  const targetStep = db.goal_steps.find((s) => s.id === stepId);
  if (!targetStep) return db;

  const nextSteps = db.goal_steps.map((step) =>
    step.id === stepId
      ? {
          ...step,
          is_completed: !step.is_completed,
          completed_at: !step.is_completed ? timestamp : null,
        }
      : step,
  );

  const siblingSteps = nextSteps.filter((s) => s.goal_id === targetStep.goal_id);
  const completedCount = siblingSteps.filter((s) => s.is_completed).length;

  const nextGoals = db.goals.map((goal) => {
    if (goal.id !== targetStep.goal_id) return goal;
    let nextStatus: GoalStatus = goal.status;
    if (completedCount === siblingSteps.length && siblingSteps.length > 0) {
      nextStatus = 'completed';
    } else if (completedCount > 0) {
      nextStatus = 'in_progress';
    } else {
      nextStatus = 'not_started';
    }
    return {
      ...goal,
      status: nextStatus,
      updated_at: timestamp,
      completed_at: nextStatus === 'completed' ? timestamp : null,
    };
  });

  const nextDb: MovaDatabase = {
    ...db,
    goal_steps: nextSteps,
    goals: nextGoals,
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function updateGoalStepTitle(
  db: MovaDatabase,
  stepId: string,
  title: string,
): MovaDatabase {
  const cleanTitle = title.trim();
  if (!cleanTitle) return db;
  const targetStep = db.goal_steps.find((s) => s.id === stepId);
  if (!targetStep) return db;
  const timestamp = nowIso();

  const nextDb: MovaDatabase = {
    ...db,
    goal_steps: db.goal_steps.map((step) =>
      step.id === stepId ? { ...step, title: cleanTitle } : step,
    ),
    goals: db.goals.map((goal) =>
      goal.id === targetStep.goal_id ? { ...goal, updated_at: timestamp } : goal,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function reorderGoalStep(
  db: MovaDatabase,
  goalId: string,
  stepId: string,
  direction: 'up' | 'down',
): MovaDatabase {
  const siblingSteps = db.goal_steps
    .filter((s) => s.goal_id === goalId)
    .sort((a, b) => a.position_order - b.position_order);
  const currentIndex = siblingSteps.findIndex((s) => s.id === stepId);
  if (currentIndex === -1) return db;

  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= siblingSteps.length) return db;

  const reordered = [...siblingSteps];
  const [moved] = reordered.splice(currentIndex, 1);
  reordered.splice(targetIndex, 0, moved);

  const orderMap = new Map(reordered.map((step, idx) => [step.id, idx]));
  const timestamp = nowIso();

  const nextDb: MovaDatabase = {
    ...db,
    goal_steps: db.goal_steps.map((step) =>
      orderMap.has(step.id) ? { ...step, position_order: orderMap.get(step.id)! } : step,
    ),
    goals: db.goals.map((goal) =>
      goal.id === goalId ? { ...goal, updated_at: timestamp } : goal,
    ),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function loadSuggestedStepsForGoal(
  db: MovaDatabase,
  goalId: string,
  suggestedSteps: string[],
): MovaDatabase {
  const user = getActiveUser(db);
  const timestamp = nowIso();
  const existingSteps = db.goal_steps.filter((s) => s.goal_id === goalId);
  const existingTitles = new Set(existingSteps.map((s) => s.title.trim().toLowerCase()));

  const uniqueNewTitles = suggestedSteps
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !existingTitles.has(s.toLowerCase()));

  if (uniqueNewTitles.length === 0) return db;

  const createdSteps: GoalStep[] = uniqueNewTitles.map((title, idx) => ({
    id: createId('step'),
    goal_id: goalId,
    user_id: user.id,
    title,
    is_completed: false,
    position_order: existingSteps.length + idx,
    created_at: timestamp,
    completed_at: null,
  }));

  const nextGoals = db.goals.map((goal) => {
    if (goal.id !== goalId) return goal;
    const shouldReopen = goal.status === 'completed';
    return {
      ...goal,
      status: shouldReopen ? ('in_progress' as GoalStatus) : goal.status,
      completed_at: shouldReopen ? null : goal.completed_at,
      updated_at: timestamp,
    };
  });

  const nextDb: MovaDatabase = {
    ...db,
    goal_steps: [...db.goal_steps, ...createdSteps],
    goals: nextGoals,
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function deleteGoalStep(db: MovaDatabase, stepId: string): MovaDatabase {
  const target = db.goal_steps.find((s) => s.id === stepId);
  const remaining = db.goal_steps.filter((s) => s.id !== stepId);

  let normalized = remaining;
  if (target) {
    const siblings = remaining
      .filter((s) => s.goal_id === target.goal_id)
      .sort((a, b) => a.position_order - b.position_order);
    const orderMap = new Map(siblings.map((step, idx) => [step.id, idx]));
    normalized = remaining.map((step) =>
      orderMap.has(step.id) ? { ...step, position_order: orderMap.get(step.id)! } : step,
    );
  }

  const nextDb: MovaDatabase = {
    ...db,
    goal_steps: normalized,
  };
  saveDatabase(nextDb);
  return nextDb;
}

/* ---------- Journal Entries ---------- */

export interface CreateJournalEntryInput {
  title: string;
  mood: JournalMood;
  affirmation?: string;
  content: string;
  gratitude: string;
  entry_date?: string;
}

export function addJournalEntry(
  db: MovaDatabase,
  input: CreateJournalEntryInput,
): MovaDatabase {
  const user = getActiveUser(db);
  const timestamp = nowIso();
  const entryDate = input.entry_date ?? timestamp.slice(0, 10);

  const entry: JournalEntry = {
    id: createId('jrn'),
    user_id: user.id,
    entry_date: entryDate,
    mood: input.mood,
    title: input.title.trim() || 'Registro do dia',
    affirmation: (input.affirmation ?? '').trim(),
    content: input.content.trim(),
    gratitude: input.gratitude.trim(),
    created_at: timestamp,
    updated_at: timestamp,
  };

  const nextDb: MovaDatabase = {
    ...db,
    journal_entries: [entry, ...db.journal_entries],
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function deleteJournalEntry(db: MovaDatabase, entryId: string): MovaDatabase {
  const nextDb: MovaDatabase = {
    ...db,
    journal_entries: db.journal_entries.filter((entry) => entry.id !== entryId),
  };
  saveDatabase(nextDb);
  return nextDb;
}

/* ---------- Selectors & Formatting Helpers ---------- */

export function getGoalsByCategory(db: MovaDatabase, category: GoalCategory): Goal[] {
  return db.goals.filter((g) => g.category === category);
}

export function getCompletedGoalsCount(db: MovaDatabase, category?: GoalCategory): number {
  return db.goals.filter((g) => {
    const matchesCategory = category ? g.category === category : true;
    return matchesCategory && g.status === 'completed';
  }).length;
}

export function getStepsForGoal(db: MovaDatabase, goalId: string): GoalStep[] {
  return db.goal_steps
    .filter((step) => step.goal_id === goalId)
    .sort((a, b) => a.position_order - b.position_order);
}

export function formatCompletedGoalsLabel(count: number): string {
  return count === 1 ? '1 meta concluída' : `${count} metas concluídas`;
}

export function formatDatePtBr(isoDate: string | null): string {
  if (!isoDate) return 'Sem prazo definido';
  const parts = isoDate.slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/* ---------- Goal Deadlines, Weekly Reviews & Alignment ---------- */

export function snoozeGoalDeadline(
  db: MovaDatabase,
  goalId: string,
  nextDateIso: string,
): MovaDatabase {
  return updateGoal(db, goalId, { target_date: nextDateIso || null });
}

export function getCurrentWeekStartIso(reference = new Date()): string {
  const date = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const dayStr = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${dayStr}`;
}

export interface SaveWeeklyReviewInput {
  week_start?: string;
  did_for_myself: string;
  what_distracted_me: string;
  one_step_this_week: string;
}

export function saveWeeklyReview(
  db: MovaDatabase,
  input: SaveWeeklyReviewInput,
): MovaDatabase {
  const user = getActiveUser(db);
  const timestamp = nowIso();
  const weekStart = input.week_start ?? getCurrentWeekStartIso();
  const existingList = db.weekly_reviews ?? [];
  const existing = existingList.find((r) => r.week_start === weekStart);

  let nextReviews: WeeklyReview[];
  if (existing) {
    nextReviews = existingList.map((r) =>
      r.id === existing.id
        ? {
            ...r,
            did_for_myself: input.did_for_myself.trim(),
            what_distracted_me: input.what_distracted_me.trim(),
            one_step_this_week: input.one_step_this_week.trim(),
            updated_at: timestamp,
          }
        : r,
    );
  } else {
    const newReview: WeeklyReview = {
      id: createId('rev'),
      user_id: user.id,
      week_start: weekStart,
      did_for_myself: input.did_for_myself.trim(),
      what_distracted_me: input.what_distracted_me.trim(),
      one_step_this_week: input.one_step_this_week.trim(),
      created_at: timestamp,
      updated_at: timestamp,
    };
    nextReviews = [newReview, ...existingList];
  }

  nextReviews.sort((a, b) => b.week_start.localeCompare(a.week_start));

  const nextDb: MovaDatabase = {
    ...db,
    weekly_reviews: nextReviews,
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function deleteWeeklyReview(db: MovaDatabase, reviewId: string): MovaDatabase {
  const nextDb: MovaDatabase = {
    ...db,
    weekly_reviews: (db.weekly_reviews ?? []).filter((r) => r.id !== reviewId),
  };
  saveDatabase(nextDb);
  return nextDb;
}

export interface LogMicroActionInput {
  category: GoalCategory;
  text: string;
}

export function logMicroAction(
  db: MovaDatabase,
  input: LogMicroActionInput,
): MovaDatabase {
  const user = getActiveUser(db);
  const timestamp = nowIso();
  const entry: MicroActionLog = {
    id: createId('micro'),
    user_id: user.id,
    category: input.category,
    text: input.text.trim(),
    completed_date: timestamp.slice(0, 10),
    created_at: timestamp,
  };

  const nextDb: MovaDatabase = {
    ...db,
    micro_action_logs: [entry, ...(db.micro_action_logs ?? [])],
  };
  saveDatabase(nextDb);
  return nextDb;
}

export interface DreamAlignmentStats {
  totalDreams: number;
  dreamsWithActiveGoal: number;
  dreamsWithCompletedGoalOnly: number;
  dreamsOnlyOnBoard: number;
  activeGoalsCount: number;
  activeGoalsWithoutBoard: number;
}

export function getDreamAlignmentStats(db: MovaDatabase): DreamAlignmentStats {
  const totalDreams = db.board_items.length;
  const activeGoals = db.goals.filter(
    (g) => g.status === 'not_started' || g.status === 'in_progress',
  );
  const completedGoals = db.goals.filter((g) => g.status === 'completed');

  const activeLinkedIds = new Set(
    activeGoals.map((g) => g.board_item_id).filter((id): id is string => Boolean(id)),
  );
  const completedLinkedIds = new Set(
    completedGoals.map((g) => g.board_item_id).filter((id): id is string => Boolean(id)),
  );

  let dreamsWithActiveGoal = 0;
  let dreamsWithCompletedGoalOnly = 0;
  let dreamsOnlyOnBoard = 0;

  for (const item of db.board_items) {
    if (activeLinkedIds.has(item.id)) {
      dreamsWithActiveGoal += 1;
    } else if (completedLinkedIds.has(item.id)) {
      dreamsWithCompletedGoalOnly += 1;
    } else {
      dreamsOnlyOnBoard += 1;
    }
  }

  const boardItemIds = new Set(db.board_items.map((item) => item.id));
  const activeGoalsWithoutBoard = activeGoals.filter(
    (g) => !g.board_item_id || !boardItemIds.has(g.board_item_id),
  ).length;

  return {
    totalDreams,
    dreamsWithActiveGoal,
    dreamsWithCompletedGoalOnly,
    dreamsOnlyOnBoard,
    activeGoalsCount: activeGoals.length,
    activeGoalsWithoutBoard,
  };
}
