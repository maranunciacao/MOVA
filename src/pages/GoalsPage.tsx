import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Award,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Image as ImageIcon,
  Link2,
  ListChecks,
  Lock,
  MoreVertical,
  Pause,
  Pencil,
  Play,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { ENABLE_PREMIUM_PAYWALL } from '../config/appConfig';
import { FilterChipsRail } from '../components/FilterChipsRail';
import { QuarterFocusCard } from '../components/QuarterFocusCard';
import { SafeImage, getThumbUrl } from '../components/SafeImage';
import { UpcomingDeadlinesBanner } from '../components/UpcomingDeadlinesBanner';
import {
  REMINDER_OFFSET_OPTIONS,
  buildGoalCalendarPayload,
  buildGoogleCalendarUrl,
  downloadIcsFile,
  isGoalPrivate,
} from '../utils/calendar';
import {
  ALL_GOAL_SUGGESTIONS,
  CATEGORY_DEFAULT_IMAGES,
  GOAL_SUGGESTIONS_BY_CATEGORY,
  getSuggestedRoadmapForGoal,
  type GoalSuggestionTemplate,
} from '../data/inspirationLibrary';
import {
  FREE_PLAN_LIMITS,
  formatCompletedGoalsLabel,
  formatDatePtBr,
  getActiveUser,
  getCompletedGoalsCount,
  getPrimaryVisionBoard,
  getStepsForGoal,
  isPremiumUser,
  type CreateBoardItemInput,
  type CreateGoalInput,
} from '../services/storage';
import { GOAL_CATEGORIES } from '../types/mova';
import type {
  Goal,
  GoalCategory,
  GoalStatus,
  MovaDatabase,
  PaywallReason,
} from '../types/mova';

interface GoalsPageProps {
  db: MovaDatabase;
  initialCategory?: 'Todas' | GoalCategory;
  onAddGoal: (input: CreateGoalInput) => void;
  onAddGoalWithBoardItem: (
    goalInput: CreateGoalInput,
    boardItemInput: CreateBoardItemInput,
  ) => void;
  onUpdateGoal: (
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
  ) => void;
  onUpdateGoalNumericProgress: (goalId: string, currentValue: number) => void;
  onSetGoalStatus: (goalId: string, status: GoalStatus) => void;
  onSnoozeGoal: (goalId: string, nextDateIso: string) => void;
  onSaveFocusAreas: (areas: GoalCategory[]) => void;
  onSaveMonthlyNoItems: (items: string[]) => void;
  onDeleteGoal: (goalId: string) => void;
  onAddStep: (goalId: string, title: string) => void;
  onToggleStep: (stepId: string) => void;
  onUpdateStepTitle: (stepId: string, title: string) => void;
  onReorderStep: (goalId: string, stepId: string, direction: 'up' | 'down') => void;
  onLoadSuggestedSteps: (goalId: string, steps: string[]) => void;
  onDeleteStep: (stepId: string) => void;
  onOpenBoard: (itemId?: string) => void;
  onShareAchievement: (goalId: string) => void;
  onRequirePaywall: (reason: PaywallReason) => void;
}

const STATUS_LABELS: Record<GoalStatus, string> = {
  not_started: 'Planejada',
  in_progress: 'Em andamento',
  paused: 'Em pausa',
  completed: 'Concluída',
};

const PRIORITY_LABELS: Record<Goal['priority'], string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
};

const SUGGESTION_TABS: { key: 'Todas' | GoalCategory; label: string }[] = [
  { key: 'Todas', label: 'Todas' },
  { key: 'Finanças', label: 'Finanças' },
  { key: 'Estudos', label: 'Estudos' },
  { key: 'Carreira', label: 'Carreira' },
  { key: 'Casa própria', label: 'Casa própria' },
  { key: 'Viagens', label: 'Viagens' },
  { key: 'Amor e família', label: 'Amor e família' },
  { key: 'Saúde e autocuidado', label: 'Saúde' },
  { key: 'Morar fora', label: 'Morar fora' },
];

export function GoalsPage({
  db,
  initialCategory = 'Todas',
  onAddGoal,
  onAddGoalWithBoardItem,
  onUpdateGoal,
  onUpdateGoalNumericProgress,
  onSetGoalStatus,
  onSnoozeGoal,
  onSaveFocusAreas,
  onSaveMonthlyNoItems,
  onDeleteGoal,
  onAddStep,
  onToggleStep,
  onUpdateStepTitle,
  onReorderStep,
  onLoadSuggestedSteps,
  onDeleteStep,
  onOpenBoard,
  onShareAchievement,
  onRequirePaywall,
}: GoalsPageProps) {
  const user = getActiveUser(db);
  const primaryBoard = getPrimaryVisionBoard(db);
  const isPremium = isPremiumUser(user);
  const atFreeLimit =
    ENABLE_PREMIUM_PAYWALL && !isPremium && db.goals.length >= FREE_PLAN_LIMITS.maxGoals;

  const [selectedCategory, setSelectedCategory] = useState<'Todas' | GoalCategory>(initialCategory);
  const [suggestionTab, setSuggestionTab] = useState<'Todas' | GoalCategory>(initialCategory);
  const [showSuggestions, setShowSuggestions] = useState(() => db.goals.length < 3);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(db.goals[0]?.id ?? null);
  const [stepDrafts, setStepDrafts] = useState<Record<string, string>>({});
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [editingStepTitle, setEditingStepTitle] = useState('');
  const [roadmapFeedbackByGoal, setRoadmapFeedbackByGoal] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [openMenuGoalId, setOpenMenuGoalId] = useState<string | null>(null);
  const [detailsGoalId, setDetailsGoalId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenuGoalId) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenuGoalId(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuGoalId(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openMenuGoalId]);

  useEffect(() => {
    if (!detailsGoalId) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDetailsGoalId(null);
        setConfirmDeleteId(null);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [detailsGoalId]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [category, setCategory] = useState<GoalCategory>(
    initialCategory === 'Todas' ? 'Carreira' : initialCategory,
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('2027-09-30');
  const [completionCriteria, setCompletionCriteria] = useState('');
  const [next15MinStep, setNext15MinStep] = useState('');
  const [isPrivateGoal, setIsPrivateGoal] = useState(false);
  const [reminderOffsets, setReminderOffsets] = useState<number[]>([7, 1, 0]);
  const [priority, setPriority] = useState<Goal['priority']>('medium');
  const [linkedBoardItemId, setLinkedBoardItemId] = useState<string>('__create__');
  const [useNumericProgress, setUseNumericProgress] = useState(false);
  const [targetValueDraft, setTargetValueDraft] = useState('');
  const [currentValueDraft, setCurrentValueDraft] = useState('');
  const [valueUnitDraft, setValueUnitDraft] = useState('');
  const [numericDrafts, setNumericDrafts] = useState<Record<string, string>>({});
  const [firstStep, setFirstStep] = useState('');
  const [suggestedSteps, setSuggestedSteps] = useState<string[]>([]);
  const [formError, setFormError] = useState('');

  const filteredGoals =
    selectedCategory === 'Todas'
      ? db.goals
      : db.goals.filter((g) => g.category === selectedCategory);

  const completedCount = getCompletedGoalsCount(
    db,
    selectedCategory === 'Todas' ? undefined : selectedCategory,
  );

  const activeSuggestions =
    suggestionTab === 'Todas'
      ? ALL_GOAL_SUGGESTIONS
      : (GOAL_SUGGESTIONS_BY_CATEGORY[suggestionTab] ?? []);

  const flashFeedback = (msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => {
      setFeedbackMessage((curr) => (curr === msg ? '' : curr));
    }, 5000);
  };

  const handleSelectCategoryFilter = (cat: 'Todas' | GoalCategory) => {
    setSelectedCategory(cat);
    setSuggestionTab(cat);
  };

  const handleQuickAddSuggestion = (sug: GoalSuggestionTemplate) => {
    if (atFreeLimit) {
      onRequirePaywall('goals_limit');
      return;
    }

    onAddGoalWithBoardItem(
      {
        category: sug.category,
        title: sug.title,
        description: sug.description,
        target_date: `${user.focus_year}-12-15`,
        priority: sug.priority,
        completion_criteria: sug.completion_criteria ?? '',
        next_15min_step: sug.next_15min_step ?? sug.steps[0] ?? '',
        initial_steps: sug.steps,
      },
      {
        type: 'image',
        frame: 'polaroid',
        category: sug.category,
        title: sug.board_item.title,
        content: sug.board_item.content,
        image_url: sug.board_item.image_url,
        aspect: 'landscape',
        card_bg: sug.board_item.card_bg,
      },
    );
    flashFeedback(`Meta "${sug.title}" adicionada e vinculada ao Vision Board.`);
  };

  const openCreateModal = () => {
    if (atFreeLimit) {
      onRequirePaywall('goals_limit');
      return;
    }
    setEditingGoalId(null);
    setCategory(selectedCategory === 'Todas' ? 'Carreira' : selectedCategory);
    setTitle('');
    setDescription('');
    setTargetDate('2027-09-30');
    setCompletionCriteria('');
    setNext15MinStep('');
    setIsPrivateGoal(false);
    setReminderOffsets([7, 1, 0]);
    setPriority('medium');
    setLinkedBoardItemId('__create__');
    setUseNumericProgress(false);
    setTargetValueDraft('');
    setCurrentValueDraft('0');
    setValueUnitDraft('');
    setFirstStep('');
    setSuggestedSteps([]);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleApplySuggestion = (sug: GoalSuggestionTemplate) => {
    setCategory(sug.category);
    setTitle(sug.title);
    setDescription(sug.description);
    setPriority(sug.priority);
    setSuggestedSteps(sug.steps);
    setFirstStep(sug.steps[0] ?? '');
    setCompletionCriteria(sug.completion_criteria ?? '');
    setNext15MinStep(sug.next_15min_step ?? sug.steps[0] ?? '');
    setLinkedBoardItemId('__create__');
    setFormError('');
  };

  const openEditModal = (goal: Goal) => {
    setEditingGoalId(goal.id);
    setCategory(goal.category);
    setTitle(goal.title);
    setDescription(goal.description);
    setTargetDate(goal.target_date ?? '');
    setCompletionCriteria(goal.completion_criteria ?? '');
    setNext15MinStep(goal.next_15min_step ?? '');
    setIsPrivateGoal(Boolean(goal.is_private));
    setReminderOffsets(
      Array.isArray(goal.reminder_offsets) && goal.reminder_offsets.length > 0
        ? goal.reminder_offsets
        : [7, 1, 0],
    );
    setPriority(goal.priority);
    setLinkedBoardItemId(goal.board_item_id ?? '');
    setUseNumericProgress(goal.progress_mode === 'numeric' && (goal.target_value ?? 0) > 0);
    setTargetValueDraft(goal.target_value ? String(goal.target_value) : '');
    setCurrentValueDraft(String(goal.current_value ?? 0));
    setValueUnitDraft(goal.value_unit ?? '');
    setFirstStep('');
    setSuggestedSteps([]);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmitGoal = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setFormError('Dê um nome claro para a sua meta.');
      return;
    }

    const parsedTarget = Number(targetValueDraft.replace(',', '.'));
    const parsedCurrent = Number(currentValueDraft.replace(',', '.'));
    if (useNumericProgress && (!Number.isFinite(parsedTarget) || parsedTarget <= 0)) {
      setFormError('Informe um valor alvo maior que zero para acompanhar por número.');
      return;
    }

    const numericPayload = useNumericProgress
      ? {
          progress_mode: 'numeric' as const,
          target_value: parsedTarget,
          current_value: Number.isFinite(parsedCurrent) && parsedCurrent >= 0 ? parsedCurrent : 0,
          value_unit: valueUnitDraft.trim(),
        }
      : {
          progress_mode: 'steps' as const,
          target_value: null,
          current_value: 0,
          value_unit: '',
        };

    if (editingGoalId) {
      onUpdateGoal(editingGoalId, {
        category,
        title: title.trim(),
        description: description.trim(),
        completion_criteria: completionCriteria.trim(),
        next_15min_step: next15MinStep.trim(),
        is_private: isPrivateGoal,
        reminder_offsets: reminderOffsets,
        target_date: targetDate || null,
        priority,
        board_item_id: linkedBoardItemId === '__create__' ? null : linkedBoardItemId || null,
        ...numericPayload,
      });
    } else {
      if (atFreeLimit) {
        setIsModalOpen(false);
        onRequirePaywall('goals_limit');
        return;
      }
      const stepsToCreate =
        suggestedSteps.length > 0
          ? suggestedSteps
          : firstStep.trim()
            ? [firstStep.trim()]
            : [];

      const extraExecutionFields = {
        completion_criteria: completionCriteria.trim(),
        next_15min_step: next15MinStep.trim(),
        is_private: isPrivateGoal,
        reminder_offsets: reminderOffsets,
      };

      if (linkedBoardItemId === '__create__') {
        onAddGoalWithBoardItem(
          {
            category,
            title: title.trim(),
            description: description.trim(),
            target_date: targetDate || null,
            priority,
            ...extraExecutionFields,
            ...numericPayload,
            initial_steps: stepsToCreate,
          },
          {
            type: 'image',
            frame: 'polaroid',
            category,
            title: title.trim().slice(0, 42),
            content: description.trim() || `Meta da categoria ${category}.`,
            image_url: CATEGORY_DEFAULT_IMAGES[category],
            aspect: 'landscape',
            card_bg: '#FFFFFF',
            is_private: isPrivateGoal,
          },
        );
        flashFeedback(`Meta "${title.trim()}" criada e vinculada ao Vision Board.`);
      } else {
        onAddGoal({
          category,
          title: title.trim(),
          description: description.trim(),
          target_date: targetDate || null,
          priority,
          board_item_id: linkedBoardItemId || null,
          ...extraExecutionFields,
          ...numericPayload,
          initial_steps: stepsToCreate,
        });
      }
    }

    setIsModalOpen(false);
    setEditingGoalId(null);
    setSuggestedSteps([]);
  };

  const handleAddStepSubmit = (event: FormEvent, goalId: string) => {
    event.preventDefault();
    const draft = stepDrafts[goalId]?.trim();
    if (!draft) return;
    onAddStep(goalId, draft);
    setStepDrafts((prev) => ({ ...prev, [goalId]: '' }));
  };

  const handleStartEditStep = (stepId: string, currentTitle: string) => {
    setEditingStepId(stepId);
    setEditingStepTitle(currentTitle);
  };

  const handleSaveEditStep = (stepId: string) => {
    const clean = editingStepTitle.trim();
    if (clean) {
      onUpdateStepTitle(stepId, clean);
    }
    setEditingStepId(null);
    setEditingStepTitle('');
  };

  const handleCancelEditStep = () => {
    setEditingStepId(null);
    setEditingStepTitle('');
  };

  const handleLoadRoadmap = (goal: Goal, existingSteps: { title: string }[]) => {
    const roadmap = getSuggestedRoadmapForGoal(goal.title, goal.category);
    const existingNormalized = new Set(
      existingSteps.map((s) => s.title.trim().toLowerCase()),
    );
    const newCount = roadmap.steps.filter(
      (s) => !existingNormalized.has(s.trim().toLowerCase()),
    ).length;

    let msg = '';
    if (newCount === 0) {
      msg = 'Todas as etapas deste roteiro já estão no seu checklist.';
    } else {
      onLoadSuggestedSteps(goal.id, roadmap.steps);
      msg =
        newCount === 1
          ? `1 nova etapa carregada (${roadmap.label}).`
          : `${newCount} novas etapas carregadas (${roadmap.label}).`;
    }

    setRoadmapFeedbackByGoal((prev) => ({ ...prev, [goal.id]: msg }));
    window.setTimeout(() => {
      setRoadmapFeedbackByGoal((prev) =>
        prev[goal.id] === msg ? { ...prev, [goal.id]: '' } : prev,
      );
    }, 5000);
  };

  return (
    <div className="p-6 lg:p-10 animate-mova-in space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#80636A]">
            PLANOS E ETAPAS
          </p>
          <h1 className="font-serif text-[34px] sm:text-[40px] font-medium leading-[1.1] text-[#383331]">
            Minhas metas
          </h1>
          <p className="text-[15px] text-[#80636A] tabular-nums">
            {formatCompletedGoalsLabel(completedCount)} · {db.goals.length}{' '}
            {ENABLE_PREMIUM_PAYWALL
              ? !isPremium
                ? `de ${FREE_PLAN_LIMITS.maxGoals} metas (Plano Gratuito)`
                : 'metas · Plano Premium'
              : db.goals.length === 1
                ? 'meta'
                : 'metas'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          <span>Nova meta</span>
        </button>
      </header>

      {/* Category Filter */}
      <FilterChipsRail ariaLabel="Filtrar metas por categoria" fadeColor="#F5EFE9">
        {(['Todas', ...GOAL_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategoryFilter(cat)}
              className={`min-h-[40px] px-4 rounded-[12px] text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#383331] text-[#FFFFFF] font-medium'
                  : 'bg-[#FFFFFF] text-[#80636A] hover:text-[#383331] border border-[#E5D8D3]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </FilterChipsRail>

      {/* Inline Feedback Banner */}
      {feedbackMessage && (
        <div className="p-4 rounded-[14px] bg-[#FAF6F2] border border-[#B98283]/45 flex flex-wrap items-center justify-between gap-3 animate-mova-in">
          <p className="text-sm text-[#383331]">{feedbackMessage}</p>
          <button
            type="button"
            onClick={() => onOpenBoard()}
            className="text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer whitespace-nowrap"
          >
            Ver no Vision Board
          </button>
        </div>
      )}

      {/* Prazos próximos */}
      <UpcomingDeadlinesBanner
        goals={db.goals}
        boardItems={db.board_items}
        onCompleteGoal={(goalId) => onSetGoalStatus(goalId, 'completed')}
        onSnoozeGoal={onSnoozeGoal}
        showEmptyState
      />

      {/* Goals List */}
      {filteredGoals.length === 0 ? (
        <div className="mova-card p-8 text-center space-y-3">
          <h2 className="font-serif text-[26px] font-medium text-[#383331]">
            Nenhuma meta em {selectedCategory}
          </h2>
          <p className="text-sm text-[#80636A]">
            Que tal dar o primeiro passo criando uma meta com prazo e etapas claras?
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[12px] bg-[#E8D5D0] text-[#383331] text-sm font-medium hover:bg-[#DFC5C1] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Criar meta
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredGoals.map((goal) => {
            const steps = getStepsForGoal(db, goal.id);
            const completedSteps = steps.filter((s) => s.is_completed).length;
            const isNumeric = goal.progress_mode === 'numeric' && (goal.target_value ?? 0) > 0;
            const currentVal = goal.current_value ?? 0;
            const targetVal = goal.target_value ?? 1;
            const numericPercent = Math.min(100, Math.round((currentVal / targetVal) * 100));
            const progress =
              goal.status === 'completed'
                ? 100
                : isNumeric
                  ? numericPercent
                  : steps.length > 0
                    ? Math.round((completedSteps / steps.length) * 100)
                    : 0;
            const isExpanded = expandedGoalId === goal.id;
            const isDone = goal.status === 'completed';
            const isPaused = goal.status === 'paused';
            const goalPrivate = isGoalPrivate(goal, db.board_items);
            const unitSuffix = goal.value_unit ? ` ${goal.value_unit}` : '';
            const formattedCurrent = new Intl.NumberFormat('pt-BR').format(currentVal);
            const formattedTarget = new Intl.NumberFormat('pt-BR').format(targetVal);
            const stepCalendarPayload = buildGoalCalendarPayload(goal, db.board_items, 'next_step');
            const stepGcalUrl = buildGoogleCalendarUrl(stepCalendarPayload);
            const linkedItem = goal.board_item_id
              ? db.board_items.find((i) => i.id === goal.board_item_id)
              : null;
            const isMenuOpen = openMenuGoalId === goal.id;

            return (
              <article key={goal.id} className="mova-card overflow-visible relative">
                <div className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() =>
                          onSetGoalStatus(goal.id, isDone ? 'in_progress' : 'completed')
                        }
                        aria-label={isDone ? `Reabrir meta ${goal.title}` : `Concluir meta ${goal.title}`}
                        className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isDone
                            ? 'bg-[#B98283] border-[#B98283] text-[#FFFFFF]'
                            : 'border-[#B98283]/60 hover:border-[#B98283] bg-[#FFFFFF]'
                        }`}
                      >
                        {isDone && <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />}
                      </button>

                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#80636A]">
                          <span>{goal.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatDatePtBr(goal.target_date)}</span>
                          {goalPrivate && (
                            <span
                              title="Meta privada"
                              aria-label="Meta privada"
                              className="inline-flex items-center text-[#B98283]"
                            >
                              <Lock className="w-3 h-3" aria-hidden="true" />
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <h2
                            onClick={() => setDetailsGoalId(goal.id)}
                            className={`font-serif text-[23px] sm:text-[25px] font-medium leading-snug cursor-pointer hover:text-[#965F61] transition-colors ${
                              isDone ? 'line-through text-[#80636A]' : 'text-[#383331]'
                            }`}
                          >
                            {goal.title}
                          </h2>
                          {isDone && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] bg-[#E8D5D0] text-[#383331] text-[11px] font-medium whitespace-nowrap">
                              <Award className="w-3 h-3 text-[#965F61]" aria-hidden="true" />
                              Conquistado
                            </span>
                          )}
                          {isPaused && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] bg-[#F5EFE9] border border-[#E5D8D3] text-[#80636A] text-[11px] font-medium whitespace-nowrap">
                              <Pause className="w-3 h-3 text-[#80636A]" aria-hidden="true" />
                              Em pausa
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-0.5 shrink-0 relative"
                      ref={isMenuOpen ? menuContainerRef : undefined}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? 'Ocultar checklist' : 'Mostrar checklist'}
                        title={isExpanded ? 'Ocultar checklist' : 'Mostrar checklist'}
                        className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] transition-colors cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4.5 h-4.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4.5 h-4.5" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setOpenMenuGoalId(isMenuOpen ? null : goal.id)}
                        aria-label={`Mais opções para ${goal.title}`}
                        aria-expanded={isMenuOpen}
                        aria-haspopup="menu"
                        className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#80636A] hover:text-[#383331] hover:bg-[#F5EFE9] transition-colors cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" aria-hidden="true" />
                      </button>

                      {isMenuOpen && (
                        <div
                          role="menu"
                          className="animate-mova-in absolute right-0 top-[calc(100%+6px)] z-30 w-60 rounded-[14px] bg-[#FFFFFF] border border-[#E5D8D3] shadow-[0_18px_40px_-14px_rgba(56,51,49,0.25)] p-1.5 space-y-0.5"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuGoalId(null);
                              setDetailsGoalId(goal.id);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-left text-xs font-medium text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                          >
                            <ListChecks className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                            <span>Ver detalhes e etapas</span>
                          </button>

                          {!isDone && (
                            <>
                              <a
                                role="menuitem"
                                href={stepGcalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpenMenuGoalId(null)}
                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-left text-xs text-[#383331] hover:bg-[#FAF6F2]"
                              >
                                <Calendar className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                                <span>Agendar no Google Agenda</span>
                              </a>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuGoalId(null);
                                  downloadIcsFile(stepCalendarPayload);
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-left text-xs text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                              >
                                <Download className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
                                <span>Baixar arquivo .ics</span>
                              </button>
                            </>
                          )}

                          {linkedItem && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuGoalId(null);
                                onOpenBoard(linkedItem.id);
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-left text-xs text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                            >
                              <Link2 className="w-4 h-4 text-[#965F61]" aria-hidden="true" />
                              <span>Ver no Vision Board</span>
                            </button>
                          )}

                          {isDone && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuGoalId(null);
                                onShareAchievement(goal.id);
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-left text-xs text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                            >
                              <Share2 className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                              <span>Compartilhar conquista</span>
                            </button>
                          )}

                          <div className="my-1 border-t border-[#ECE2DD]" />

                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuGoalId(null);
                              openEditModal(goal);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-left text-xs text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
                            <span>Editar meta</span>
                          </button>

                          {!isDone && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuGoalId(null);
                                onSetGoalStatus(goal.id, isPaused ? 'in_progress' : 'paused');
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-left text-xs text-[#383331] hover:bg-[#FAF6F2] cursor-pointer"
                            >
                              {isPaused ? (
                                <>
                                  <Play className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                                  <span>Retomar meta</span>
                                </>
                              ) : (
                                <>
                                  <Pause className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
                                  <span>Pausar com gentileza</span>
                                </>
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuGoalId(null);
                              setConfirmDeleteId(goal.id);
                              setDetailsGoalId(goal.id);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-left text-xs text-[#965F61] hover:bg-[#FBF3F3] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            <span>Excluir meta</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Progress Hairline */}
                  <div className="space-y-1.5 pl-9">
                    <div className="h-1.5 w-full rounded-full bg-[#E8D5D0]/70 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isPaused ? 'bg-[#C4B5B0]' : 'bg-[#B98283]'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#80636A] tabular-nums">
                      <span>
                        {isNumeric
                          ? `${formattedCurrent}${unitSuffix} de ${formattedTarget}${unitSuffix}`
                          : `${completedSteps} de ${steps.length} ${
                              steps.length === 1 ? 'etapa' : 'etapas'
                            }`}
                      </span>
                      <span>{progress}%</span>
                    </div>
                  </div>
                </div>

                {/* Focused Checklist (Progressive Disclosure) */}
                {isExpanded && (
                  <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-[#ECE2DD] bg-[#FAF7F4]/55 rounded-b-[16px] space-y-3">
                    {steps.length > 0 ? (
                      <ul className="space-y-1.5">
                        {steps.map((step) => (
                          <li key={step.id}>
                            <button
                              type="button"
                              onClick={() => onToggleStep(step.id)}
                              className="w-full flex items-center gap-3 text-left min-h-[34px] px-2.5 py-1.5 rounded-[10px] hover:bg-[#FFFFFF]/80 transition-colors cursor-pointer"
                            >
                              <span
                                className={`w-4.5 h-4.5 rounded-[5px] border flex items-center justify-center shrink-0 transition-colors ${
                                  step.is_completed
                                    ? 'bg-[#B98283] border-[#B98283] text-[#FFFFFF]'
                                    : 'border-[#B98283]/50 bg-[#FFFFFF]'
                                }`}
                              >
                                {step.is_completed && (
                                  <Check className="w-3 h-3" strokeWidth={2.5} aria-hidden="true" />
                                )}
                              </span>
                              <span
                                className={`text-sm leading-snug break-words ${
                                  step.is_completed
                                    ? 'line-through text-[#80636A]'
                                    : 'text-[#383331]'
                                }`}
                              >
                                {step.title}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-[#80636A]">
                        Nenhuma etapa adicionada ainda.
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setDetailsGoalId(goal.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#965F61] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Gerenciar etapas e detalhes</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Ready-to-Add Goal Suggestions (1 click + Vision Board link) */}
      <section
        aria-labelledby="goal-suggestions-heading"
        className="mova-card p-5 sm:p-6 space-y-4"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B98283]">
                Sugestões prontas · 1 clique
              </p>
              <h2
                id="goal-suggestions-heading"
                className="font-serif text-[24px] font-medium text-[#383331] leading-snug"
              >
                Exemplos prontos por área
              </h2>
              <p className="text-xs text-[#80636A]">
                Ao adicionar, a meta já é vinculada a um cartão polaroid no seu Vision Board "{primaryBoard.title}".
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowSuggestions((prev) => !prev)}
              aria-expanded={showSuggestions}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] border border-[#E5D8D3] bg-[#FAF6F2] hover:bg-[#F2E8E4] text-xs font-medium text-[#383331] shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span>{showSuggestions ? 'Recolher sugestões' : 'Ver sugestões'}</span>
              {showSuggestions ? (
                <ChevronUp className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
              )}
            </button>
          </div>

          {showSuggestions && (
            <FilterChipsRail ariaLabel="Áreas com sugestões de metas" fadeColor="#FFFFFF">
              {SUGGESTION_TABS.map((tab) => {
                const active = suggestionTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setSuggestionTab(tab.key);
                      setShowSuggestions(true);
                    }}
                    className={`min-h-[36px] px-3.5 rounded-[10px] text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#383331] text-[#FFFFFF] font-medium'
                        : 'bg-[#FAF6F2] text-[#80636A] border border-[#E5D8D3] hover:text-[#383331]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </FilterChipsRail>
          )}
        </div>

        {showSuggestions && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {activeSuggestions.map((sug) => {
              const existingGoal = db.goals.find(
                (g) => g.title.trim().toLowerCase() === sug.title.trim().toLowerCase(),
              );
              const existingLinkedItem = existingGoal?.board_item_id
                ? db.board_items.find((i) => i.id === existingGoal.board_item_id)
                : null;

              return (
                <div
                  key={sug.id}
                  className="p-3.5 rounded-[14px] border border-[#ECE2DD] bg-[#FAF7F4]/75 flex items-start gap-3.5"
                >
                  <div className="w-16 h-16 rounded-[10px] overflow-hidden bg-[#E8D5D0] shrink-0 border border-[#E5D8D3]">
                    <SafeImage
                      src={getThumbUrl(sug.board_item.image_url)}
                      alt={sug.board_item.title}
                      fallbackTitle={sug.board_item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#B98283]">
                        {sug.category} · {sug.steps.length} etapas
                      </p>
                      <h3 className="font-serif text-[19px] font-medium text-[#383331] leading-snug">
                        {sug.title}
                      </h3>
                      <p className="text-xs text-[#80636A] leading-relaxed line-clamp-2">
                        {sug.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {existingGoal ? (
                        <>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#80636A]">
                            <Check className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                            Adicionada
                          </span>
                          {existingLinkedItem ? (
                            <button
                              type="button"
                              onClick={() => onOpenBoard(existingLinkedItem.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer"
                            >
                              <Link2 className="w-3 h-3" aria-hidden="true" />
                              Ver no Vision Board
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openEditModal(existingGoal)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer"
                            >
                              <Link2 className="w-3 h-3" aria-hidden="true" />
                              Vincular ao Vision Board
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleQuickAddSuggestion(sug)}
                          className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[10px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Adicionar e vincular</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Blindagem de foco: Foco do Trimestre */}
      <QuarterFocusCard
        focusAreas={user.quarter_focus_areas ?? []}
        monthlyNoItems={user.monthly_no_items ?? []}
        onSaveFocusAreas={onSaveFocusAreas}
        onSaveMonthlyNoItems={onSaveMonthlyNoItems}
        onOpenCategory={(cat) => handleSelectCategoryFilter(cat)}
      />

      {/* Modal: Criar / Editar Meta */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-goal-heading"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#383331]/40 backdrop-blur-xs p-0 sm:p-4"
        >
          <div className="bg-[#FFFFFF] w-full sm:max-w-lg rounded-t-[24px] sm:rounded-[20px] p-6 sm:p-7 space-y-5 shadow-xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4">
              <h2
                id="modal-goal-heading"
                className="font-serif text-[28px] font-medium text-[#383331]"
              >
                {editingGoalId ? 'Editar meta' : 'Criar nova meta'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Fechar"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[#F5EFE9] text-[#80636A] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitGoal} className="space-y-4">
              {!editingGoalId && (
                <div className="space-y-2.5 p-3.5 rounded-[14px] bg-[#FAF6F2] border border-[#ECE2DD]">
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B98283]">
                    Sugestões prontas de {category}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(GOAL_SUGGESTIONS_BY_CATEGORY[category] ?? []).map((sug) => (
                      <button
                        key={sug.id}
                        type="button"
                        onClick={() => handleApplySuggestion(sug)}
                        className="text-left text-xs px-3 py-1.5 rounded-[10px] bg-[#FFFFFF] border border-[#E5D8D3] hover:border-[#B98283] text-[#383331] transition-colors cursor-pointer"
                      >
                        + {sug.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="goal-category" className="text-xs font-medium text-[#80636A]">
                    Categoria
                  </label>
                  <select
                    id="goal-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as GoalCategory)}
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  >
                    {GOAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="goal-priority" className="text-xs font-medium text-[#80636A]">
                    Prioridade
                  </label>
                  <select
                    id="goal-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Goal['priority'])}
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  >
                    <option value="high">Alta</option>
                    <option value="medium">Média</option>
                    <option value="low">Baixa</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="goal-title" className="text-xs font-medium text-[#80636A]">
                  Título da meta
                </label>
                <input
                  id="goal-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Ex.: Juntar entrada da casa própria"
                  className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="goal-date" className="text-xs font-medium text-[#80636A]">
                  Prazo desejado
                </label>
                <input
                  id="goal-date"
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="goal-desc" className="text-xs font-medium text-[#80636A]">
                  Por que essa meta importa?
                </label>
                <textarea
                  id="goal-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva a intenção por trás desse objetivo..."
                  className="w-full rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#383331] placeholder:text-[#80636A]/60 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 p-3.5 rounded-[14px] bg-[#FAF6F2] border border-[#ECE2DD]">
                <div className="space-y-1.5">
                  <label htmlFor="goal-criteria" className="text-xs font-medium text-[#383331]">
                    Critério de conclusão (objetivo)
                  </label>
                  <input
                    id="goal-criteria"
                    type="text"
                    value={completionCriteria}
                    onChange={(e) => setCompletionCriteria(e.target.value)}
                    placeholder="Ex.: Ter R$ 6.000 aplicados em Tesouro Selic"
                    className="w-full min-h-[42px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-sm text-[#383331] placeholder:text-[#80636A]/60"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="goal-next-15" className="text-xs font-medium text-[#383331]">
                    Próximo passo de 15 min
                  </label>
                  <input
                    id="goal-next-15"
                    type="text"
                    value={next15MinStep}
                    onChange={(e) => setNext15MinStep(e.target.value)}
                    placeholder="Ex.: Abrir o app do banco e somar gastos fixos"
                    className="w-full min-h-[42px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-sm text-[#383331] placeholder:text-[#80636A]/60"
                  />
                </div>

                {targetDate && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-medium text-[#383331]">
                      Lembretes antes do prazo
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {REMINDER_OFFSET_OPTIONS.map((opt) => {
                        const checked = reminderOffsets.includes(opt.days);
                        return (
                          <button
                            key={opt.days}
                            type="button"
                            aria-pressed={checked}
                            onClick={() =>
                              setReminderOffsets((prev) =>
                                prev.includes(opt.days)
                                  ? prev.filter((d) => d !== opt.days)
                                  : [...prev, opt.days].sort((a, b) => b - a),
                              )
                            }
                            className={`min-h-[34px] px-3 rounded-[9px] text-xs border transition-colors cursor-pointer ${
                              checked
                                ? 'bg-[#B98283] border-[#B98283] text-[#FFFFFF] font-medium'
                                : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <label className="inline-flex items-start gap-2.5 pt-1 text-xs text-[#383331] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isPrivateGoal}
                    onChange={(e) => setIsPrivateGoal(e.target.checked)}
                    className="accent-[#B98283] w-4 h-4 rounded mt-0.5 cursor-pointer"
                  />
                  <span className="leading-snug">
                    <span className="font-medium">Marcar como privada</span>
                    <span className="block text-[11px] text-[#80636A]">
                      Usa “Bloco pessoal · MOVA” e “Check-in de meta · MOVA” no Google Agenda, no .ics e nos alertas.
                    </span>
                  </span>
                </label>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="goal-board-link" className="text-xs font-medium text-[#80636A]">
                  Vincular a um item do Vision Board
                </label>
                <select
                  id="goal-board-link"
                  value={linkedBoardItemId}
                  onChange={(e) => setLinkedBoardItemId(e.target.value)}
                  className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                >
                  {!editingGoalId && (
                    <option value="__create__">
                      Criar novo cartão polaroid no Vision Board "{primaryBoard.title}"
                    </option>
                  )}
                  <option value="">Não vincular agora</option>
                  {db.board_items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} ({item.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Optional Numeric Progress Tracking */}
              <div className="p-3.5 rounded-[14px] bg-[#FAF6F2] border border-[#ECE2DD] space-y-3">
                <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#383331] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={useNumericProgress}
                    onChange={(e) => setUseNumericProgress(e.target.checked)}
                    className="accent-[#B98283] w-4 h-4 rounded cursor-pointer"
                  />
                  <span>Acompanhar por número ou porcentagem (opcional)</span>
                </label>

                {useNumericProgress && (
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="space-y-1">
                      <label htmlFor="goal-current-val" className="text-[11px] text-[#80636A]">
                        Atual
                      </label>
                      <input
                        id="goal-current-val"
                        type="number"
                        step="any"
                        min={0}
                        value={currentValueDraft}
                        onChange={(e) => setCurrentValueDraft(e.target.value)}
                        placeholder="0"
                        className="w-full min-h-[40px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-xs text-[#383331] tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="goal-target-val" className="text-[11px] text-[#80636A]">
                        Meta alvo
                      </label>
                      <input
                        id="goal-target-val"
                        type="number"
                        step="any"
                        min={1}
                        value={targetValueDraft}
                        onChange={(e) => {
                          setTargetValueDraft(e.target.value);
                          setFormError('');
                        }}
                        placeholder="Ex.: 10000"
                        className="w-full min-h-[40px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-xs text-[#383331] tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="goal-unit" className="text-[11px] text-[#80636A]">
                        Unidade
                      </label>
                      <input
                        id="goal-unit"
                        type="text"
                        value={valueUnitDraft}
                        onChange={(e) => setValueUnitDraft(e.target.value)}
                        placeholder="R$, meses, %"
                        className="w-full min-h-[40px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-xs text-[#383331]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {!editingGoalId && (
                <div className="space-y-1.5">
                  <label htmlFor="goal-first-step" className="text-xs font-medium text-[#80636A]">
                    Primeira etapa do checklist (opcional)
                  </label>
                  <input
                    id="goal-first-step"
                    type="text"
                    value={firstStep}
                    onChange={(e) => setFirstStep(e.target.value)}
                    placeholder="Ex.: Simular valor mensal de reserva"
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
                  />
                </div>
              )}

              {formError && <p className="text-xs text-[#965F61] font-medium">{formError}</p>}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[44px] px-4 rounded-[12px] text-sm text-[#80636A] hover:text-[#383331] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
                >
                  {editingGoalId ? 'Salvar alterações' : 'Salvar meta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Goal Details & Full Management Modal */}
      {(() => {
        const goal = detailsGoalId ? db.goals.find((g) => g.id === detailsGoalId) : null;
        if (!goal) return null;

        const steps = getStepsForGoal(db, goal.id);
        const completedSteps = steps.filter((s) => s.is_completed).length;
        const isNumeric = goal.progress_mode === 'numeric' && (goal.target_value ?? 0) > 0;
        const currentVal = goal.current_value ?? 0;
        const targetVal = goal.target_value ?? 1;
        const isDone = goal.status === 'completed';
        const isPaused = goal.status === 'paused';
        const goalPrivate = isGoalPrivate(goal, db.board_items);
        const unitSuffix = goal.value_unit ? ` ${goal.value_unit}` : '';
        const formattedCurrent = new Intl.NumberFormat('pt-BR').format(currentVal);
        const formattedTarget = new Intl.NumberFormat('pt-BR').format(targetVal);
        const stepCalendarPayload = buildGoalCalendarPayload(goal, db.board_items, 'next_step');
        const deadlineCalendarPayload = buildGoalCalendarPayload(goal, db.board_items, 'deadline');
        const stepGcalUrl = buildGoogleCalendarUrl(stepCalendarPayload);
        const deadlineGcalUrl = buildGoogleCalendarUrl(deadlineCalendarPayload);
        const linkedItem = goal.board_item_id
          ? db.board_items.find((i) => i.id === goal.board_item_id)
          : null;

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="goal-details-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#383331]/40 backdrop-blur-[2px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setDetailsGoalId(null);
                setConfirmDeleteId(null);
              }
            }}
          >
            <div className="mova-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5 animate-mova-in">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#B98283]">
                    {goal.category} · {STATUS_LABELS[goal.status]} · Prioridade{' '}
                    {PRIORITY_LABELS[goal.priority].toLowerCase()}
                  </p>
                  <h2
                    id="goal-details-title"
                    className="font-serif text-[26px] sm:text-[28px] font-medium text-[#383331] leading-tight"
                  >
                    {goal.title}
                  </h2>
                  <p className="text-xs text-[#80636A] tabular-nums">
                    Prazo: {formatDatePtBr(goal.target_date)}
                    {goal.completed_at ? ` · Conquistado em ${formatDatePtBr(goal.completed_at)}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDetailsGoalId(null);
                    setConfirmDeleteId(null);
                  }}
                  aria-label="Fechar detalhes da meta"
                  className="min-w-[38px] min-h-[38px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {goal.description && (
                <p className="text-sm text-[#80636A] leading-relaxed">{goal.description}</p>
              )}

              {goalPrivate && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#FAF6F2] border border-[#E5D8D3] text-[11px] font-medium text-[#80636A]">
                  <Lock className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                  Privado · agenda e alertas usam rótulo genérico
                </span>
              )}

              {(goal.completion_criteria || goal.next_15min_step) && (
                <div className="p-3.5 rounded-[12px] bg-[#FAF7F4] border border-[#ECE2DD] space-y-1.5 text-xs">
                  {goal.completion_criteria && (
                    <p className="text-[#383331] leading-snug">
                      <span className="font-semibold text-[#80636A]">Critério de conclusão:</span>{' '}
                      {goal.completion_criteria}
                    </p>
                  )}
                  {goal.next_15min_step && (
                    <p className="text-[#383331] leading-snug">
                      <span className="font-semibold text-[#965F61]">Próximo passo (15 min):</span>{' '}
                      {goal.next_15min_step}
                    </p>
                  )}
                </div>
              )}

              {isNumeric && (
                <div className="p-3.5 rounded-[12px] bg-[#FAF7F4] border border-[#ECE2DD] space-y-2">
                  <p className="text-xs font-medium text-[#80636A] tabular-nums">
                    Progresso numérico: {formattedCurrent}
                    {unitSuffix} de {formattedTarget}
                    {unitSuffix}
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const raw = numericDrafts[goal.id];
                      if (raw === undefined || raw.trim() === '') return;
                      const val = Number(raw.replace(',', '.'));
                      if (!Number.isFinite(val)) return;
                      onUpdateGoalNumericProgress(goal.id, Math.max(0, val));
                      setNumericDrafts((prev) => {
                        const next = { ...prev };
                        delete next[goal.id];
                        return next;
                      });
                    }}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={numericDrafts[goal.id] ?? String(currentVal)}
                      onChange={(e) =>
                        setNumericDrafts((prev) => ({ ...prev, [goal.id]: e.target.value }))
                      }
                      aria-label={`Atualizar progresso numérico de ${goal.title}`}
                      className="w-28 min-h-[38px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-xs text-[#383331] tabular-nums"
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] px-3.5 rounded-[10px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-xs font-medium cursor-pointer"
                    >
                      Atualizar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const stepSize = targetVal >= 1000 ? 100 : targetVal >= 100 ? 10 : 1;
                        onUpdateGoalNumericProgress(goal.id, currentVal + stepSize);
                      }}
                      className="min-h-[38px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-xs text-[#80636A] tabular-nums cursor-pointer"
                    >
                      +{targetVal >= 1000 ? 100 : targetVal >= 100 ? 10 : 1}
                    </button>
                  </form>
                </div>
              )}

              {linkedItem && (
                <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FAF7F4] border border-[#ECE2DD]">
                  {linkedItem.image_url ? (
                    <img
                      src={getThumbUrl(linkedItem.image_url)}
                      alt={linkedItem.title}
                      className="w-10 h-10 rounded-[8px] object-cover border border-[#E5D8D3] shrink-0"
                    />
                  ) : (
                    <span className="w-10 h-10 rounded-[8px] bg-[#F2E8E4] border border-[#E5D8D3] flex items-center justify-center shrink-0">
                      <ImageIcon className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDetailsGoalId(null);
                      onOpenBoard(linkedItem.id);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#965F61] hover:text-[#383331] underline underline-offset-4 cursor-pointer min-w-0"
                  >
                    <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">Vinculada ao Vision Board: {linkedItem.title}</span>
                  </button>
                </div>
              )}

              {/* Calendar & Reminders */}
              {!isDone && (
                <div className="p-3.5 rounded-[12px] bg-[#FAF7F4] border border-[#ECE2DD] space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={stepGcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-[10px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] font-medium whitespace-nowrap"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                      <span>Agendar no Google Agenda</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(stepCalendarPayload)}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-[#80636A] hover:text-[#383331] cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>.ics</span>
                    </button>
                  </div>

                  {goal.target_date && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ECE2DD]">
                      <span className="text-[#80636A]">
                        Lembretes de prazo ({(goal.reminder_offsets ?? [7, 1, 0])
                          .map((d) => (d === 0 ? 'no dia' : `${d}d antes`))
                          .join(', ')})
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={deadlineGcalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#965F61] hover:text-[#383331] underline underline-offset-4 whitespace-nowrap"
                        >
                          Prazo no Agenda
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadIcsFile(deadlineCalendarPayload)}
                          className="text-[#80636A] hover:text-[#383331] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                        >
                          Prazo .ics
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Checklist Full Management */}
              <div className="space-y-3 pt-2 border-t border-[#ECE2DD]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#80636A]">
                    Etapas · {completedSteps} de {steps.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleLoadRoadmap(goal, steps)}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#F2E8E4] text-[#383331] text-xs font-medium whitespace-nowrap cursor-pointer"
                  >
                    <ListChecks className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                    <span>Carregar roteiro sugerido</span>
                  </button>
                </div>

                {roadmapFeedbackByGoal[goal.id] && (
                  <p className="text-xs text-[#965F61] animate-mova-in">
                    {roadmapFeedbackByGoal[goal.id]}
                  </p>
                )}

                {steps.length > 0 && (
                  <ul className="space-y-2">
                    {steps.map((step, stepIndex) => {
                      const isEditingThisStep = editingStepId === step.id;
                      const itemCalendarPayload = buildGoalCalendarPayload(
                        goal,
                        db.board_items,
                        'next_step',
                        { stepTitle: step.title },
                      );
                      const itemGcalUrl = buildGoogleCalendarUrl(itemCalendarPayload);

                      return (
                        <li
                          key={step.id}
                          className="rounded-[12px] bg-[#FAF7F4] border border-[#ECE2DD] px-3 py-2"
                        >
                          {isEditingThisStep ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleSaveEditStep(step.id);
                              }}
                              className="flex flex-wrap items-center gap-2"
                            >
                              <input
                                type="text"
                                autoFocus
                                value={editingStepTitle}
                                onChange={(e) => setEditingStepTitle(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Escape') handleCancelEditStep();
                                }}
                                aria-label="Editar texto da etapa"
                                className="flex-1 min-w-[160px] min-h-[36px] rounded-[9px] border border-[#B98283]/60 bg-[#FFFFFF] px-3 text-sm text-[#383331]"
                              />
                              <button
                                type="submit"
                                className="min-h-[36px] px-3 rounded-[9px] bg-[#B98283] text-[#FFFFFF] text-xs font-medium cursor-pointer"
                              >
                                Salvar
                              </button>
                              <button
                                type="button"
                                onClick={handleCancelEditStep}
                                className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] cursor-pointer"
                                aria-label="Cancelar edição"
                              >
                                <X className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </form>
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => onToggleStep(step.id)}
                                className="flex items-center gap-2.5 text-left flex-1 min-w-0 min-h-[32px] cursor-pointer"
                              >
                                <span
                                  className={`w-4.5 h-4.5 rounded-[5px] border flex items-center justify-center shrink-0 ${
                                    step.is_completed
                                      ? 'bg-[#B98283] border-[#B98283] text-[#FFFFFF]'
                                      : 'border-[#B98283]/50 bg-[#FFFFFF]'
                                  }`}
                                >
                                  {step.is_completed && (
                                    <Check className="w-3 h-3" strokeWidth={2.5} aria-hidden="true" />
                                  )}
                                </span>
                                <span
                                  className={`text-sm leading-snug break-words ${
                                    step.is_completed
                                      ? 'line-through text-[#80636A]'
                                      : 'text-[#383331]'
                                  }`}
                                >
                                  {step.title}
                                </span>
                              </button>

                              <div className="flex items-center justify-end gap-0.5 pl-7 sm:pl-0 shrink-0">
                                <button
                                  type="button"
                                  disabled={stepIndex === 0}
                                  onClick={() => onReorderStep(goal.id, step.id, 'up')}
                                  aria-label={`Mover etapa "${step.title}" para cima`}
                                  className="min-w-[30px] min-h-[30px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#FFFFFF] disabled:opacity-30 cursor-pointer"
                                >
                                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  disabled={stepIndex === steps.length - 1}
                                  onClick={() => onReorderStep(goal.id, step.id, 'down')}
                                  aria-label={`Mover etapa "${step.title}" para baixo`}
                                  className="min-w-[30px] min-h-[30px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#FFFFFF] disabled:opacity-30 cursor-pointer"
                                >
                                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStartEditStep(step.id, step.title)}
                                  aria-label={`Editar etapa ${step.title}`}
                                  className="min-w-[30px] min-h-[30px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#FFFFFF] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <a
                                  href={itemGcalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Agendar etapa "${step.title}"`}
                                  className="min-w-[30px] min-h-[30px] rounded-full flex items-center justify-center text-[#965F61] hover:bg-[#F2E8E4]"
                                >
                                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => downloadIcsFile(itemCalendarPayload)}
                                  aria-label={`Baixar .ics da etapa ${step.title}`}
                                  className="min-w-[30px] min-h-[30px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#FFFFFF] cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteStep(step.id)}
                                  aria-label={`Excluir etapa ${step.title}`}
                                  className="min-w-[30px] min-h-[30px] rounded-full flex items-center justify-center text-[#80636A] hover:text-[#965F61] hover:bg-[#F2E8E4] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}

                <form
                  onSubmit={(e) => handleAddStepSubmit(e, goal.id)}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={stepDrafts[goal.id] ?? ''}
                    onChange={(e) =>
                      setStepDrafts((prev) => ({ ...prev, [goal.id]: e.target.value }))
                    }
                    placeholder="Adicionar nova etapa ao checklist..."
                    aria-label="Nova etapa para esta meta"
                    className="flex-1 min-h-[42px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] px-4 rounded-[10px] bg-[#E8D5D0] hover:bg-[#DFC5C1] text-[#383331] text-sm font-medium whitespace-nowrap cursor-pointer"
                  >
                    Adicionar etapa
                  </button>
                </form>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECE2DD] text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDetailsGoalId(null);
                      openEditModal(goal);
                    }}
                    className="text-[#80636A] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                  >
                    Editar meta
                  </button>
                  {!isDone && (
                    <button
                      type="button"
                      onClick={() => onSetGoalStatus(goal.id, isPaused ? 'in_progress' : 'paused')}
                      className="text-[#80636A] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                    >
                      {isPaused ? 'Retomar meta' : 'Pausar meta'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSetGoalStatus(goal.id, isDone ? 'in_progress' : 'completed')}
                    className="font-medium text-[#965F61] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                  >
                    {isDone ? 'Reabrir meta' : 'Marcar como concluída'}
                  </button>
                </div>

                {confirmDeleteId === goal.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-[#80636A]">Excluir esta meta?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteGoal(goal.id);
                        setConfirmDeleteId(null);
                        setDetailsGoalId(null);
                      }}
                      className="font-semibold text-[#965F61] underline underline-offset-2 cursor-pointer"
                    >
                      Sim, excluir
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-[#80636A] cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(goal.id)}
                    className="text-[#80636A] hover:text-[#965F61] underline underline-offset-4 cursor-pointer"
                  >
                    Excluir meta
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
