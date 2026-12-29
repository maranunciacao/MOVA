import { useState } from 'react';
import { ArrowRight, Plus, Briefcase, Wallet, BookOpen, Compass, Check, Shuffle } from 'lucide-react';
import { FilterChipsRail } from '../components/FilterChipsRail';
import { QuarterFocusCard } from '../components/QuarterFocusCard';
import { SafeImage } from '../components/SafeImage';
import { UpcomingDeadlinesBanner } from '../components/UpcomingDeadlinesBanner';
import {
  QUICK_CHECKIN_OPTIONS,
  pickAffirmationForCheckIn,
  pickMicroAction,
  type QuickCheckInOption,
} from '../data/wellness';
import {
  formatCompletedGoalsLabel,
  getActiveUser,
  getCompletedGoalsCount,
  getGoalsByCategory,
  getPrimaryVisionBoard,
} from '../services/storage';
import { GOAL_CATEGORIES } from '../types/mova';
import type { GoalCategory, JournalMood, MovaDatabase, RouteKey } from '../types/mova';

interface HomePageProps {
  db: MovaDatabase;
  onNavigate: (route: RouteKey) => void;
  onOpenCategory: (category: GoalCategory) => void;
  onSaveFocusAreas: (areas: GoalCategory[]) => void;
  onSaveMonthlyNoItems: (items: string[]) => void;
  onCompleteGoal: (goalId: string) => void;
  onSnoozeGoal: (goalId: string, nextDateIso: string) => void;
  onSaveQuickCheckIn: (input: { mood: JournalMood; label: string; affirmation: string }) => void;
  onLogMicroAction: (category: GoalCategory, text: string) => void;
}

export function HomePage({
  db,
  onNavigate,
  onOpenCategory,
  onSaveFocusAreas,
  onSaveMonthlyNoItems,
  onCompleteGoal,
  onSnoozeGoal,
  onSaveQuickCheckIn,
  onLogMicroAction,
}: HomePageProps) {
  const user = getActiveUser(db);
  const board = getPrimaryVisionBoard(db);
  const boardItemCount = db.board_items.length;

  const [selectedCheckIn, setSelectedCheckIn] = useState<QuickCheckInOption['key'] | null>(null);
  const [checkInSeed, setCheckInSeed] = useState(0);
  const [checkInSaved, setCheckInSaved] = useState(false);

  const [microArea, setMicroArea] = useState<GoalCategory>('Carreira');
  const [microSeed, setMicroSeed] = useState(0);
  const [microFeedback, setMicroFeedback] = useState('');
  const [completedMicroKey, setCompletedMicroKey] = useState<string | null>(null);

  const activeMicroAction = pickMicroAction(microArea, microSeed);
  const currentMicroKey = `${microArea}::${microSeed}`;
  const isCurrentMicroDone = completedMicroKey === currentMicroKey;

  const activeCheckInOption = selectedCheckIn
    ? QUICK_CHECKIN_OPTIONS.find((item) => item.key === selectedCheckIn) ?? null
    : null;
  const activeAffirmation = selectedCheckIn
    ? pickAffirmationForCheckIn(selectedCheckIn, checkInSeed)
    : '';

  const careerGoals = getGoalsByCategory(db, 'Carreira');
  const careerCompleted = getCompletedGoalsCount(db, 'Carreira');
  const careerProgress =
    careerGoals.length > 0 ? Math.round((careerCompleted / careerGoals.length) * 100) : 0;

  const financeGoals = getGoalsByCategory(db, 'Finanças');
  const financeCompleted = getCompletedGoalsCount(db, 'Finanças');
  const financeProgress =
    financeGoals.length > 0 ? Math.round((financeCompleted / financeGoals.length) * 100) : 0;

  const totalCompletedMicro = (db.micro_action_logs ?? []).length;
  const totalCompletedSteps = db.goal_steps.filter((s) => s.is_completed).length + totalCompletedMicro;
  const totalSteps = db.goal_steps.length;
  const journalCount = db.journal_entries.length;

  const handleCompleteMicroAction = () => {
    onLogMicroAction(microArea, activeMicroAction);
    setCompletedMicroKey(currentMicroKey);
    const msg = 'Passo registrado no seu progresso ♡';
    setMicroFeedback(msg);
    window.setTimeout(() => {
      setMicroFeedback((curr) => (curr === msg ? '' : curr));
    }, 4500);
  };

  const handleShuffleMicroAction = () => {
    setMicroSeed((prev) => prev + 1);
    setCompletedMicroKey(null);
    setMicroFeedback('');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-10 animate-mova-in space-y-5 sm:space-y-7 lg:space-y-8">
      {/* Greeting Header */}
      <header className="space-y-1 max-w-2xl">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#80636A]">
          BEM-VINDA DE VOLTA ♡
        </p>
        <h1 className="font-serif text-[32px] sm:text-[40px] lg:text-[46px] font-medium leading-[1.08] text-[#383331] tracking-[-0.01em]">
          Seus sonhos em movimento.
        </h1>
        <p className="text-sm sm:text-[15px] text-[#80636A] leading-relaxed">
          Um passo de cada vez. Uma vida com intenção.
        </p>
      </header>

      {/* Primary Hero Card: Vision Board 2027 */}
      <section aria-labelledby="vision-board-heading">
        <div className="mova-card overflow-hidden grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] items-stretch">
          <div className="p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p
                id="vision-board-heading"
                className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]"
              >
                SEU VISION BOARD {board.year}
              </p>
              <h2 className="font-serif text-[24px] sm:text-[30px] font-medium leading-[1.15] text-[#383331]">
                {boardItemCount === 0
                  ? 'Transforme seus sonhos em um espaço visual calmo e inspirador'
                  : `${boardItemCount} ${boardItemCount === 1 ? 'inspiração reunida' : 'inspirações reunidas'} para ${board.year}`}
              </h2>
              <p className="text-xs sm:text-sm text-[#80636A] leading-relaxed max-w-md">
                {boardItemCount === 0
                  ? 'Reúna referências, afirmações e intenções para manter foco no que realmente importa ao longo do ano.'
                  : 'Continue cultivando seu Vision Board com novas imagens, palavras-âncora e escolhas intencionais.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('quadro')}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] active:scale-[0.99] text-[#FFFFFF] text-sm font-medium transition-all whitespace-nowrap cursor-pointer"
              >
                <span>
                  {boardItemCount === 0
                    ? 'Criar meu Vision Board'
                    : 'Continuar meu Vision Board'}
                </span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
              </button>

              {boardItemCount > 0 && (
                <span className="text-xs text-[#80636A] mova-num">
                  {boardItemCount} {boardItemCount === 1 ? 'item salvo' : 'itens salvos'}
                </span>
              )}
            </div>
          </div>

          <div className="relative min-h-[140px] sm:min-h-[180px] md:min-h-[220px] overflow-hidden bg-[#E8D5D0]">
            <SafeImage
              src="/src/assets/images/mova_hero_vision_board_1798461036709.jpg"
              alt="Vision board em painel de linho com fotos de viagens, casa iluminada, trabalho, bem-estar, flores secas e cartões em tons neutros"
              fallbackTitle="Vision Board 2027"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="hidden md:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#FFFFFF] via-[#FFFFFF]/30 to-transparent pointer-events-none"
            />
          </div>
        </div>
      </section>

      {/* Compact Quick 1-Tap Emotional Check-In & Daily Micro-Action */}
      <section aria-label="Check-in rápido e micro-ação do dia" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="mova-card p-4 sm:p-5 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#B98283]">
                CHECK-IN DE 1 TOQUE
              </p>
              <h2 className="font-serif text-[21px] sm:text-[23px] font-medium text-[#383331] leading-tight">
                Como você está agora?
              </h2>
            </div>
          </div>

          <div role="group" aria-label="Como você está se sentindo agora" className="flex flex-wrap gap-1.5">
            {QUICK_CHECKIN_OPTIONS.map((option) => {
              const active = selectedCheckIn === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    if (selectedCheckIn === option.key) {
                      setCheckInSeed((s) => s + 1);
                    } else {
                      setSelectedCheckIn(option.key);
                      setCheckInSeed(0);
                    }
                    setCheckInSaved(false);
                  }}
                  className={`min-h-[34px] px-3 rounded-[10px] text-xs sm:text-sm border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F2E8E4] border-[#B98283] text-[#383331] font-medium'
                      : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {activeCheckInOption ? (
            <div className="pt-2.5 border-t border-[#ECE2DD] space-y-2 animate-mova-in">
              <p className="font-serif italic text-[19px] text-[#383331] leading-snug">
                “{activeAffirmation}”
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#80636A]">{activeCheckInOption.supportText}</p>
                {checkInSaved ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#965F61] whitespace-nowrap">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Salvo no diário
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveQuickCheckIn({
                        mood: activeCheckInOption.mood,
                        label: activeCheckInOption.label,
                        affirmation: activeAffirmation,
                      });
                      setCheckInSaved(true);
                    }}
                    className="text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer whitespace-nowrap"
                  >
                    Registrar no diário
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#80636A]">
              Toque em uma palavra para receber uma afirmação curta feita para o seu momento.
            </p>
          )}
        </div>

        <div className="mova-card p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#B98283]">
                MICRO-AÇÃO SUGERIDA
              </p>
              <h2 className="font-serif text-[21px] sm:text-[23px] font-medium text-[#383331] leading-tight">
                Um passo leve em {microArea}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleShuffleMicroAction}
              aria-label="Sortear outra micro-ação"
              title="Sortear outra micro-ação"
              className="min-w-[32px] min-h-[32px] rounded-[10px] border border-[#E5D8D3] bg-[#FAF6F2] hover:bg-[#F2E8E4] text-[#80636A] hover:text-[#383331] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <FilterChipsRail ariaLabel="Escolher área para ver micro-ação" fadeColor="#FFFFFF">
            {GOAL_CATEGORIES.map((cat) => {
              const active = microArea === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setMicroArea(cat);
                    setMicroSeed(0);
                    setMicroFeedback('');
                  }}
                  className={`min-h-[32px] px-2.5 rounded-[10px] text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#383331] text-[#FFFFFF] font-medium'
                      : 'bg-[#FAF6F2] text-[#80636A] border border-[#E5D8D3] hover:text-[#383331]'
                  }`}
                >
                  {cat === 'Saúde e autocuidado' ? 'Saúde' : cat}
                </button>
              );
            })}
          </FilterChipsRail>

          <div className="pt-2.5 border-t border-[#ECE2DD] space-y-2.5">
            <p className="text-sm text-[#383331] leading-relaxed">
              {activeMicroAction}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCompleteMicroAction}
                  disabled={isCurrentMicroDone}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[10px] text-xs font-medium transition-colors whitespace-nowrap ${
                    isCurrentMicroDone
                      ? 'bg-[#F2E8E4] text-[#965F61] cursor-default'
                      : 'bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] cursor-pointer'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                  <span>{isCurrentMicroDone ? 'Feito hoje' : 'Fiz isso hoje'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenCategory(microArea)}
                  className="text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] whitespace-nowrap cursor-pointer"
                >
                  Ver área
                </button>
              </div>

              {isCurrentMicroDone && (
                <button
                  type="button"
                  onClick={handleShuffleMicroAction}
                  className="text-xs text-[#80636A] hover:text-[#383331] underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  Sortear outra
                </button>
              )}
            </div>

            {microFeedback && (
              <p role="status" className="text-xs font-medium text-[#965F61] animate-mova-in">
                {microFeedback}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Prazos próximos (só exibe se houver metas vencidas ou nos próximos 30 dias) */}
      <UpcomingDeadlinesBanner
        goals={db.goals}
        boardItems={db.board_items}
        onCompleteGoal={onCompleteGoal}
        onSnoozeGoal={onSnoozeGoal}
        onOpenGoals={() => onNavigate('metas')}
        maxItems={3}
      />

      {/* Resumo compacto do Foco do Trimestre -> edição completa em Metas */}
      <QuarterFocusCard
        focusAreas={user.quarter_focus_areas ?? []}
        monthlyNoItems={user.monthly_no_items ?? []}
        onSaveFocusAreas={onSaveFocusAreas}
        onSaveMonthlyNoItems={onSaveMonthlyNoItems}
        onOpenCategory={onOpenCategory}
        onEditFocus={() => onNavigate('metas')}
        summaryOnly
      />

      {/* Section: Minhas metas */}
      <section aria-labelledby="my-goals-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="my-goals-heading"
            className="font-serif text-[26px] sm:text-[30px] font-medium text-[#383331] leading-tight"
          >
            Minhas metas
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('metas')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#80636A] hover:text-[#B98283] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Ver todas</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card: Carreira */}
          <button
            type="button"
            onClick={() => onOpenCategory('Carreira')}
            className="mova-card mova-card-hover overflow-hidden text-left group w-full flex flex-col cursor-pointer"
          >
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#E8D5D0] relative">
              <SafeImage
                src="/src/assets/images/mova_home_carreira_1798461128999.jpg"
                alt="Espaço de trabalho iluminado com notebook, blazer de linho, planta arquitetônica, caderno aberto e estetoscópio evocando diversas profissões e carreira"
                fallbackTitle="Carreira"
                className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5 w-full">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#B98283]">
                    <Briefcase className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#80636A]">
                      Área de foco
                    </span>
                  </div>
                  <h3 className="font-serif text-[26px] font-medium text-[#383331] leading-tight">
                    Carreira
                  </h3>
                  <p className="text-sm text-[#80636A] mova-num">
                    {formatCompletedGoalsLabel(careerCompleted)}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full bg-[#F5EFE9] group-hover:bg-[#E8D5D0] flex items-center justify-center text-[#80636A] group-hover:text-[#383331] transition-colors shrink-0"
                >
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                </span>
              </div>

              <div className="space-y-2">
                <div className="h-1.5 w-full rounded-full bg-[#E8D5D0]/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#B98283] transition-all duration-300"
                    style={{ width: `${careerProgress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#80636A] mova-num">
                  <span>
                    {careerGoals.length} {careerGoals.length === 1 ? 'meta ativa' : 'metas ativas'}
                  </span>
                  <span>{careerProgress}%</span>
                </div>
              </div>
            </div>
          </button>

          {/* Card: Finanças */}
          <button
            type="button"
            onClick={() => onOpenCategory('Finanças')}
            className="mova-card mova-card-hover overflow-hidden text-left group w-full flex flex-col cursor-pointer"
          >
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#E8D5D0] relative">
              <SafeImage
                src="/src/assets/images/mova_home_financas_1798461128382.jpg"
                alt="Tablet com gráfico minimalista de crescimento financeiro, porta-cartões com notas, caneta dourada e calculadora sobre mesa de travertino"
                fallbackTitle="Finanças"
                className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5 w-full">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#B98283]">
                    <Wallet className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#80636A]">
                      Área de foco
                    </span>
                  </div>
                  <h3 className="font-serif text-[26px] font-medium text-[#383331] leading-tight">
                    Finanças
                  </h3>
                  <p className="text-sm text-[#80636A] mova-num">
                    {formatCompletedGoalsLabel(financeCompleted)}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full bg-[#F5EFE9] group-hover:bg-[#E8D5D0] flex items-center justify-center text-[#80636A] group-hover:text-[#383331] transition-colors shrink-0"
                >
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                </span>
              </div>

              <div className="space-y-2">
                <div className="h-1.5 w-full rounded-full bg-[#E8D5D0]/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#B98283] transition-all duration-300"
                    style={{ width: `${financeProgress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#80636A] mova-num">
                  <span>
                    {financeGoals.length} {financeGoals.length === 1 ? 'meta ativa' : 'metas ativas'}
                  </span>
                  <span>{financeProgress}%</span>
                </div>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Quiet Companion Row: Diário & Evolução (2-column grid on mobile and desktop) */}
      <section aria-label="Atalhos da jornada" className="grid grid-cols-2 gap-3 sm:gap-5">
        <button
          type="button"
          onClick={() => onNavigate('diario')}
          className="mova-card mova-card-hover p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4 min-w-0">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-[11px] bg-[#F2E8E4] text-[#B98283] flex items-center justify-center shrink-0">
              <BookOpen className="w-[17px] h-[17px]" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5 sm:space-y-1">
              <h3 className="font-serif text-[19px] sm:text-[22px] font-medium text-[#383331] leading-tight">
                Diário
              </h3>
              <p className="text-xs sm:text-sm text-[#80636A] leading-snug mova-num">
                {journalCount === 0
                  ? 'Registre hoje'
                  : `${journalCount} ${journalCount === 1 ? 'reflexão salva' : 'reflexões salvas'}`}
              </p>
            </div>
          </div>
          <Plus className="hidden sm:block w-5 h-5 text-[#80636A] shrink-0" strokeWidth={1.7} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('evolucao')}
          className="mova-card mova-card-hover p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4 min-w-0">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-[11px] bg-[#F2E8E4] text-[#B98283] flex items-center justify-center shrink-0">
              <Compass className="w-[17px] h-[17px]" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5 sm:space-y-1">
              <h3 className="font-serif text-[19px] sm:text-[22px] font-medium text-[#383331] leading-tight">
                Evolução
              </h3>
              <p className="text-xs sm:text-sm text-[#80636A] leading-snug mova-num">
                {totalCompletedMicro > 0
                  ? `${totalCompletedSteps} ${totalCompletedSteps === 1 ? 'passo feito' : 'passos feitos'}`
                  : `${totalCompletedSteps} de ${totalSteps} passos`}
              </p>
            </div>
          </div>
          <ArrowRight className="hidden sm:block w-5 h-5 text-[#80636A] shrink-0" strokeWidth={1.7} aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
