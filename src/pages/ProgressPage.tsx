import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { DreamAlignmentCard } from '../components/DreamAlignmentCard';
import { WeeklyReviewCard } from '../components/WeeklyReviewCard';
import {
  formatCompletedGoalsLabel,
  formatDatePtBr,
  getActiveUser,
  getCompletedGoalsCount,
  getGoalsByCategory,
  type SaveWeeklyReviewInput,
} from '../services/storage';
import { GOAL_CATEGORIES } from '../types/mova';
import type { JournalMood, MovaDatabase, RouteKey } from '../types/mova';

interface ProgressPageProps {
  db: MovaDatabase;
  onNavigate: (route: RouteKey) => void;
  onSaveWeeklyReview: (input: SaveWeeklyReviewInput) => void;
  onDeleteWeeklyReview: (reviewId: string) => void;
  onOpenShare: (mode?: 'progress' | 'achievement', goalId?: string) => void;
}

const TRACKED_CATEGORIES = GOAL_CATEGORIES;

const MONTH_LABELS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const MOOD_LABELS: Record<JournalMood, string> = {
  serena: 'Serena',
  focada: 'Focada',
  grata: 'Grata',
  reflexiva: 'Reflexiva',
  animada: 'Animada',
  calma: 'Calma',
  cansada: 'Cansada',
  ansiosa: 'Ansiosa',
};

interface MonthlyActivity {
  monthIndex: number;
  label: string;
  goalsCompleted: number;
  stepsCompleted: number;
  microActionsCompleted: number;
  diaryEntries: number;
  total: number;
}

export function ProgressPage({
  db,
  onNavigate,
  onSaveWeeklyReview,
  onDeleteWeeklyReview,
  onOpenShare,
}: ProgressPageProps) {
  const user = getActiveUser(db);
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();

  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [activeMonth, setActiveMonth] = useState<number>(currentMonth);

  const microActionLogs = db.micro_action_logs ?? [];
  const totalGoals = db.goals.length;
  const completedGoals = getCompletedGoalsCount(db);
  const totalSteps = db.goal_steps.length;
  const completedGoalSteps = db.goal_steps.filter((s) => s.is_completed).length;
  const completedMicroActions = microActionLogs.length;
  const completedSteps = completedGoalSteps + completedMicroActions;
  const boardItems = db.board_items.length;
  const journalEntries = db.journal_entries.length;

  const overallPercent =
    totalGoals > 0
      ? Math.round(
          ((completedGoals / totalGoals) * 0.5 +
            (totalSteps > 0 ? completedGoalSteps / totalSteps : 0) * 0.5) *
            100,
        )
      : 0;

  // Build real 12-month progress strictly from persisted timestamps
  const monthlyData: MonthlyActivity[] = MONTH_LABELS.map((label, monthIndex) => {
    const goalsCompleted = db.goals.filter((g) => {
      if (g.status !== 'completed' || !g.completed_at) return false;
      const d = new Date(g.completed_at);
      return d.getFullYear() === selectedYear && d.getMonth() === monthIndex;
    }).length;

    const stepsCompleted = db.goal_steps.filter((s) => {
      if (!s.is_completed || !s.completed_at) return false;
      const d = new Date(s.completed_at);
      return d.getFullYear() === selectedYear && d.getMonth() === monthIndex;
    }).length;

    const microActionsCompleted = microActionLogs.filter((m) => {
      const dateStr = m.completed_date || m.created_at;
      const d = new Date(`${dateStr.slice(0, 10)}T12:00:00`);
      return d.getFullYear() === selectedYear && d.getMonth() === monthIndex;
    }).length;

    const diaryEntries = db.journal_entries.filter((entry) => {
      const dateStr = entry.entry_date || entry.created_at;
      const d = new Date(`${dateStr.slice(0, 10)}T12:00:00`);
      return d.getFullYear() === selectedYear && d.getMonth() === monthIndex;
    }).length;

    return {
      monthIndex,
      label,
      goalsCompleted,
      stepsCompleted,
      microActionsCompleted,
      diaryEntries,
      total: goalsCompleted * 2 + stepsCompleted + microActionsCompleted + diaryEntries,
    };
  });

  const maxMonthlyTotal = Math.max(4, ...monthlyData.map((m) => m.total));
  const selectedMonthInfo = monthlyData[activeMonth] ?? monthlyData[0];

  // Year summary highlights
  const completedGoalsList = db.goals
    .filter((g) => g.status === 'completed')
    .sort((a, b) => (b.completed_at || '').localeCompare(a.completed_at || ''));

  const moodCounts = db.journal_entries.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {});
  const topMoodEntry = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
  const topMoodLabel = topMoodEntry
    ? MOOD_LABELS[topMoodEntry[0] as JournalMood] ?? topMoodEntry[0]
    : null;

  const yearOptions = Array.from(new Set([currentYear, user.focus_year])).sort();
  const isYearTransition = currentYear < user.focus_year;
  const hasAnyActivity = completedGoals > 0 || completedSteps > 0 || journalEntries > 0;
  const currentMonthLabel = MONTH_LABELS[currentMonth] ?? 'Dez';

  return (
    <div className="p-4 sm:p-6 lg:p-10 animate-mova-in space-y-6 sm:space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#80636A]">
              EVOLUÇÃO E CLAREZA
            </p>
            {isYearTransition && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[8px] bg-[#F2E8E4] border border-[#E5D8D3] text-[10.5px] font-semibold text-[#965F61] whitespace-nowrap">
                Preparação para {user.focus_year}
              </span>
            )}
          </div>
          <h1 className="font-serif text-[34px] sm:text-[40px] font-medium leading-[1.1] text-[#383331]">
            Seu progresso
          </h1>
          <p className="text-[15px] text-[#80636A] leading-relaxed">
            {isYearTransition
              ? `Você está em ${currentMonthLabel.toLowerCase()}/${currentYear}, preparando o seu ciclo de ${user.focus_year}. Tudo o que você começar agora já conta como movimento real.`
              : 'Contagem real das suas metas concluídas, movimento mês a mês e resumo do ano.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenShare('progress')}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share2 className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          <span>Compartilhar</span>
        </button>
      </header>

      {/* Primary KPI Strip OR Gentle Empty State */}
      {!hasAnyActivity ? (
        <section
          aria-label="Início da sua jornada"
          className="mova-card p-7 sm:p-9 text-center space-y-4 bg-[#FFFFFF]"
        >
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
            {isYearTransition ? `PREPARAÇÃO PARA ${user.focus_year}` : `CICLO ${user.focus_year}`}
          </p>
          <h2 className="font-serif text-[28px] sm:text-[34px] font-medium text-[#383331] leading-tight max-w-xl mx-auto">
            Sua história de {user.focus_year} começa com o primeiro passo
          </h2>
          <p className="text-sm sm:text-[15px] text-[#80636A] leading-relaxed max-w-md mx-auto">
            Quando você escrever sua primeira página no diário, concluir uma micro-ação ou marcar uma etapa, seus números ganharão vida aqui — sem pressa e sem cobrança.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('diario')}
              className="w-full sm:w-auto min-h-[46px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
            >
              Escrever minha primeira página
            </button>
          </div>
        </section>
      ) : (
        <section aria-label="Resumo geral" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="mova-card p-5 space-y-2">
            <p className="text-xs text-[#80636A]">Metas concluídas</p>
            <p className="mova-num text-[34px] font-medium leading-none text-[#383331]">
              {completedGoals}
              <span className="text-base font-normal text-[#80636A]">/{totalGoals}</span>
            </p>
          </div>

          <div className="mova-card p-5 space-y-2">
            <p className="text-xs text-[#80636A]">Passos realizados</p>
            <p className="mova-num text-[34px] font-medium leading-none text-[#383331]">
              {completedSteps}
              {completedMicroActions === 0 && (
                <span className="text-base font-normal text-[#80636A]">/{totalSteps}</span>
              )}
            </p>
            {completedMicroActions > 0 && (
              <p className="text-[11px] text-[#80636A] mova-num">
                {completedGoalSteps}/{totalSteps} de metas · {completedMicroActions}{' '}
                {completedMicroActions === 1 ? 'micro-ação' : 'micro-ações'}
              </p>
            )}
          </div>

          <div className="mova-card p-5 space-y-2">
            <p className="text-xs text-[#80636A]">Páginas no diário</p>
            <p className="mova-num text-[34px] font-medium leading-none text-[#383331]">
              {journalEntries}
            </p>
          </div>

          <div className="mova-card p-5 space-y-2">
            <p className="text-xs text-[#80636A]">Itens no Vision Board</p>
            <p className="mova-num text-[34px] font-medium leading-none text-[#383331]">
              {boardItems}
            </p>
          </div>
        </section>
      )}

      {/* Sonhos com meta ativa vs. Apenas no Vision Board */}
      <DreamAlignmentCard db={db} onNavigate={onNavigate} />

      {/* Revisão semanal curta (3 perguntas) */}
      <WeeklyReviewCard
        reviews={db.weekly_reviews ?? []}
        onSaveReview={onSaveWeeklyReview}
        onDeleteReview={onDeleteWeeklyReview}
      />

      {/* Progresso Mensal */}
      <section aria-labelledby="monthly-progress-heading" className="mova-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id="monthly-progress-heading"
              className="font-serif text-[26px] font-medium text-[#383331]"
            >
              Progresso mensal
            </h2>
            <p className="text-sm text-[#80636A]">
              Toque em um mês para ver o detalhe de metas, passos e registros no diário.
            </p>
          </div>

          {yearOptions.length > 1 && (
            <div className="inline-flex items-center gap-1 p-1 rounded-[12px] bg-[#F5EFE9] self-start">
              {yearOptions.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3.5 py-1.5 rounded-[9px] text-xs tabular-nums transition-colors cursor-pointer ${
                    selectedYear === yr
                      ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                      : 'text-[#80636A] hover:text-[#383331]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 12-Month Bars */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2.5 sm:gap-3 items-end pt-4">
          {monthlyData.map((item) => {
            const isActive = item.monthIndex === activeMonth;
            const heightPct = item.total > 0 ? Math.max(14, Math.round((item.total / maxMonthlyTotal) * 100)) : 6;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setActiveMonth(item.monthIndex)}
                aria-pressed={isActive}
                className="flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-[#B98283]"
              >
                <span className="text-[10px] text-[#80636A] tabular-nums min-h-[14px]">
                  {item.total > 0 ? item.total : ''}
                </span>
                <div className="w-full h-28 sm:h-32 rounded-[10px] bg-[#FAF6F2] flex items-end p-1 overflow-hidden">
                  <div
                    className={`w-full rounded-[6px] transition-all duration-300 ${
                      item.total > 0
                        ? isActive
                          ? 'bg-[#B98283]'
                          : 'bg-[#D8B4B5] group-hover:bg-[#B98283]'
                        : isActive
                          ? 'bg-[#E8D5D0]'
                          : 'bg-[#ECE2DD]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`text-[11px] leading-none ${
                    isActive ? 'font-semibold text-[#383331]' : 'text-[#80636A]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Month Detail Row */}
        <div className="pt-4 border-t border-[#ECE2DD] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
          <p className="font-serif text-[22px] text-[#383331]">
            {selectedMonthInfo.label} de {selectedYear}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#80636A] mova-num">
            <span>{formatCompletedGoalsLabel(selectedMonthInfo.goalsCompleted)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {selectedMonthInfo.stepsCompleted + selectedMonthInfo.microActionsCompleted}{' '}
              {selectedMonthInfo.stepsCompleted + selectedMonthInfo.microActionsCompleted === 1
                ? 'passo feito'
                : 'passos feitos'}
              {selectedMonthInfo.microActionsCompleted > 0
                ? ` (${selectedMonthInfo.microActionsCompleted} micro)`
                : ''}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {selectedMonthInfo.diaryEntries}{' '}
              {selectedMonthInfo.diaryEntries === 1 ? 'página no diário' : 'páginas no diário'}
            </span>
          </div>
        </div>
      </section>

      {/* Resumo do Ano */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
        <div className="mova-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="font-serif text-[26px] font-medium text-[#383331]">
                Resumo do ano · {user.focus_year}
              </h2>
              <p className="text-sm text-[#80636A] tabular-nums">
                {overallPercent}% de avanço combinado entre metas e passos
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('metas')}
              className="text-xs font-medium text-[#80636A] underline underline-offset-4 hover:text-[#B98283] transition-colors self-start sm:self-auto cursor-pointer"
            >
              Ver metas
            </button>
          </div>

          <div className="divide-y divide-[#ECE2DD]">
            {TRACKED_CATEGORIES.map((category) => {
              const goalsInCat = getGoalsByCategory(db, category);
              const completedInCat = getCompletedGoalsCount(db, category);
              const percent =
                goalsInCat.length > 0 ? Math.round((completedInCat / goalsInCat.length) * 100) : 0;

              return (
                <div key={category} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-serif text-[21px] text-[#383331]">{category}</span>
                    <span className="text-xs text-[#80636A] tabular-nums">
                      {formatCompletedGoalsLabel(completedInCat)} · {goalsInCat.length}{' '}
                      {goalsInCat.length === 1 ? 'meta' : 'metas'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E8D5D0]/65 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#B98283] transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Highlights & Mood Summary */}
        <div className="mova-card p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-serif text-[26px] font-medium text-[#383331]">
              Conquistas e clima
            </h2>
            <p className="text-sm text-[#80636A]">
              Pequenos marcos reunidos durante sua jornada.
            </p>
          </div>

          <div className="p-4 rounded-[12px] bg-[#FAF6F2] border border-[#ECE2DD] space-y-1">
            <p className="text-xs text-[#80636A]">Sentimento mais presente no diário</p>
            <p className="font-serif text-2xl text-[#383331]">
              {topMoodLabel ?? 'Ainda sem registros'}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium text-[#80636A]">Metas já concluídas</p>
            {completedGoalsList.length === 0 ? (
              <p className="text-sm text-[#80636A] leading-relaxed">
                Quando você concluir uma meta, ela aparecerá registrada aqui como parte da sua história de {user.focus_year}.
              </p>
            ) : (
              <ul className="divide-y divide-[#ECE2DD]">
                {completedGoalsList.slice(0, 5).map((goal) => (
                  <li
                    key={goal.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-serif text-lg text-[#383331] leading-snug truncate">
                        {goal.title}
                      </p>
                      <p className="text-xs text-[#80636A] tabular-nums">
                        {goal.category} · {formatDatePtBr(goal.completed_at)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenShare('achievement', goal.id)}
                      aria-label={`Compartilhar conquista ${goal.title}`}
                      className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#80636A] hover:text-[#B98283] hover:bg-[#FAF6F2] transition-colors shrink-0 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
