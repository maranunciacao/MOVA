import { ArrowRight } from 'lucide-react';
import { getDreamAlignmentStats } from '../services/storage';
import type { MovaDatabase, RouteKey } from '../types/mova';

interface DreamAlignmentCardProps {
  db: MovaDatabase;
  onNavigate?: (route: RouteKey) => void;
  compact?: boolean;
}

export function DreamAlignmentCard({
  db,
  onNavigate,
  compact = false,
}: DreamAlignmentCardProps) {
  const stats = getDreamAlignmentStats(db);
  const total = stats.totalDreams;
  const activePct = total > 0 ? Math.round((stats.dreamsWithActiveGoal / total) * 100) : 0;
  const boardOnlyPct = total > 0 ? Math.round((stats.dreamsOnlyOnBoard / total) * 100) : 0;

  return (
    <section
      aria-labelledby="dream-alignment-heading"
      className={`mova-card ${compact ? 'p-5 space-y-3' : 'p-6 sm:p-7 space-y-5'}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
            CONEXÃO ENTRE VISION BOARD E AÇÃO
          </p>
          <h2
            id="dream-alignment-heading"
            className={`font-serif font-medium text-[#383331] leading-tight ${
              compact ? 'text-[22px]' : 'text-[26px]'
            }`}
          >
            Sonhos com meta ativa vs. apenas no Vision Board
          </h2>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate(stats.dreamsOnlyOnBoard > 0 ? 'quadro' : 'metas')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer whitespace-nowrap"
          >
            <span>{stats.dreamsOnlyOnBoard > 0 ? 'Transformar em meta' : 'Ver metas'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-[12px] bg-[#FAF6F2] border border-[#ECE2DD] space-y-1.5">
          <p className="text-xs text-[#80636A]">Sonhos com meta ativa</p>
          <p className="mova-num text-[30px] font-medium leading-none text-[#383331]">
            {stats.dreamsWithActiveGoal}
            {total > 0 && <span className="text-sm font-normal text-[#80636A] ml-1.5">{activePct}%</span>}
          </p>
        </div>

        <div className="p-4 rounded-[12px] bg-[#FAF6F2] border border-[#ECE2DD] space-y-1.5">
          <p className="text-xs text-[#80636A]">Apenas no Vision Board</p>
          <p className="mova-num text-[30px] font-medium leading-none text-[#383331]">
            {stats.dreamsOnlyOnBoard}
            {total > 0 && <span className="text-sm font-normal text-[#80636A] ml-1.5">{boardOnlyPct}%</span>}
          </p>
        </div>
      </div>

      {total > 0 ? (
        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-[#ECE2DD] overflow-hidden flex">
            <div
              className="h-full bg-[#B98283] transition-all duration-300"
              style={{ width: `${activePct}%` }}
            />
            {stats.dreamsWithCompletedGoalOnly > 0 && (
              <div
                className="h-full bg-[#80636A] transition-all duration-300"
                style={{
                  width: `${Math.round((stats.dreamsWithCompletedGoalOnly / total) * 100)}%`,
                }}
              />
            )}
          </div>
          <p className="text-xs text-[#80636A] leading-relaxed tabular-nums">
            {stats.totalDreams}{' '}
            {stats.totalDreams === 1 ? 'sonho no Vision Board' : 'sonhos no Vision Board'}
            {stats.dreamsWithCompletedGoalOnly > 0
              ? ` · ${stats.dreamsWithCompletedGoalOnly} com meta já conquistada`
              : ''}
            {stats.activeGoalsWithoutBoard > 0
              ? ` · ${stats.activeGoalsWithoutBoard} ${
                  stats.activeGoalsWithoutBoard === 1
                    ? 'meta ativa sem vínculo visual'
                    : 'metas ativas sem vínculo visual'
                }`
              : ''}
          </p>
        </div>
      ) : (
        <p className="text-xs text-[#80636A] leading-relaxed">
          Cole referências no seu Vision Board e vincule cada sonho a uma meta ativa para acompanhar essa proporção aqui.
        </p>
      )}
    </section>
  );
}
