export type RouteKey = 'inicio' | 'quadro' | 'metas' | 'diario' | 'evolucao' | 'perfil';

export type GoalCategory =
  | 'Carreira'
  | 'Finanças'
  | 'Estudos'
  | 'Casa própria'
  | 'Viagens'
  | 'Amor e família'
  | 'Saúde e autocuidado'
  | 'Morar fora';

export const GOAL_CATEGORIES: GoalCategory[] = [
  'Carreira',
  'Finanças',
  'Estudos',
  'Casa própria',
  'Viagens',
  'Amor e família',
  'Saúde e autocuidado',
  'Morar fora',
];

export type PlanTier = 'free' | 'premium';
export type BillingCycle = 'monthly' | 'annual';
export type PaywallReason = 'boards_limit' | 'goals_limit' | 'hd_export' | 'upgrade';

export type GoalStatus = 'not_started' | 'in_progress' | 'paused' | 'completed';

export type BoardItemType = 'image' | 'affirmation' | 'intention' | 'sticker';

export type BoardItemFrame = 'clean' | 'polaroid' | 'sticker';

export type BoardTemplate = 'freeform' | 'grid' | 'editorial' | 'focus' | 'scrapbook';

export type BoardMode = 'free' | 'guided';

export type JournalMood =
  | 'serena'
  | 'focada'
  | 'grata'
  | 'reflexiva'
  | 'animada'
  | 'calma'
  | 'cansada'
  | 'ansiosa';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  intention_phrase: string;
  focus_year: number;
  plan: PlanTier;
  billing_cycle: BillingCycle;
  privacy_mask_enabled?: boolean;
  quarter_focus_areas?: GoalCategory[];
  monthly_no_items?: string[];
  demo_pass_hint?: string;
  created_at: string;
  updated_at: string;
}

export interface VisionBoard {
  id: string;
  user_id: string;
  title: string;
  subtitle: string;
  year: number;
  mode: BoardMode;
  theme: 'linen' | 'rose' | 'stone';
  background_color: string;
  template: BoardTemplate;
  created_at: string;
  updated_at: string;
}

export type BoardExportPreset = 'board' | 'wallpaper' | 'stories';

export interface BoardItem {
  id: string;
  board_id: string;
  user_id: string;
  type: BoardItemType;
  frame?: BoardItemFrame;
  category: GoalCategory;
  title: string;
  content: string;
  image_url: string | null;
  fallback_url?: string | null;
  ai_prompt?: string | null;
  source_library_id?: string | null;
  locked?: boolean;
  is_private?: boolean;
  is_featured?: boolean;
  featured_restore?: {
    x: number;
    y: number;
    w: number;
    h: number;
    z_index: number;
  };
  position_order: number;
  aspect: 'portrait' | 'landscape' | 'square';
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  z_index: number;
  card_bg: string;
  created_at: string;
  updated_at: string;
}

export type GoalProgressMode = 'steps' | 'numeric';

export interface Goal {
  id: string;
  user_id: string;
  category: GoalCategory;
  title: string;
  description: string;
  completion_criteria?: string;
  next_15min_step?: string;
  is_private?: boolean;
  reminder_offsets?: number[];
  target_date: string | null;
  status: GoalStatus;
  priority: 'low' | 'medium' | 'high';
  board_item_id?: string | null;
  progress_mode?: GoalProgressMode;
  target_value?: number | null;
  current_value?: number | null;
  value_unit?: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface GoalStep {
  id: string;
  goal_id: string;
  user_id: string;
  title: string;
  is_completed: boolean;
  position_order: number;
  created_at: string;
  completed_at: string | null;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  entry_date: string;
  mood: JournalMood;
  title: string;
  affirmation: string;
  content: string;
  gratitude: string;
  created_at: string;
  updated_at: string;
}

export interface WeeklyReview {
  id: string;
  user_id: string;
  week_start: string;
  did_for_myself: string;
  what_distracted_me: string;
  one_step_this_week: string;
  created_at: string;
  updated_at: string;
}

export interface MicroActionLog {
  id: string;
  user_id: string;
  category: GoalCategory;
  text: string;
  completed_date: string;
  created_at: string;
}

export interface MovaDatabase {
  schema_version: number;
  active_user_id: string | null;
  active_board_id: string | null;
  is_authenticated: boolean;
  favorite_item_ids?: string[];
  users: User[];
  vision_boards: VisionBoard[];
  board_items: BoardItem[];
  goals: Goal[];
  goal_steps: GoalStep[];
  journal_entries: JournalEntry[];
  weekly_reviews?: WeeklyReview[];
  micro_action_logs?: MicroActionLog[];
}
