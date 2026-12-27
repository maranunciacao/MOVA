import { useState } from 'react';
import { Bell, Calendar, Check, Clock, Download, Lock } from 'lucide-react';
import { formatDatePtBr } from '../services/storage';
import {
  buildGoalCalendarPayload,
  buildGoogleCalendarUrl,
  downloadIcsFile,
} from '../utils/calendar';
import { addDaysToIsoDate, getGoalDeadlineAlerts } from '../utils/deadlines';
import type { BoardItem, Goal } from '../types/mova';

interface UpcomingDeadlinesBannerProps {
  goals: Goal[];
  boardItems: BoardItem[];
  onCompleteGoal: (goalId: string) => void;
  onSnoozeGoal: (goalId: string, nextDateIso: string) => void;
  onOpenGoals?: () => void;
  maxItems?: number;
  showEmptyState?: boolean;
}

export function UpcomingDeadlinesBanner({
  goals,
  boardItems,
  onCompleteGoal,
  onSnoozeGoal,
  onOpenGoals,
  maxItems,
  showEmptyState = false,
}: UpcomingDeadlinesBannerProps) {
  const [snoozingId, setSnoozingId] = useState<string | null>(null);
  const [customDate, setCustomDate] = useState('');

  const allAlerts = getGoalDeadlineAlerts(goals, boardItems, 30);
  const visibleAlerts = maxItems ? allAlerts.slice(0, maxItems) : allAlerts;

  if (allAlerts.length === 0) {
    if (!showEmptyState) return null;
    return (
      <section aria-label="Prazos próximos" className="mova-card p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-[10px] bg-[#FAF6F2] text-[#B98283] flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[#383331]">Prazos próximos</p>
            <p className="text-xs text-[#80636A]">
              Nenhuma meta vence nos próximos 30 dias. Tudo em paz por aqui.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="upcoming-deadlines-heading"
      className="mova-card p-5 sm:p-6 space-y-4 border-[#E8D5D0]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-[10px] bg-[#F2E8E4] text-[#B98283] flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B98283]">
              Prazos próximos · {allAlerts.length}{' '}
              {allAlerts.length === 1 ? 'alerta' : 'alertas'}
            </p>
            <h2
              id="upcoming-deadlines-heading"
              className="font-serif text-[22px] font-medium text-[#383331] leading-snug"
            >
              Lembretes de conclusão
            </h2>
          </div>
        </div>

        {onOpenGoals && maxItems && allAlerts.length > maxItems && (
          <button
            type="button"
            onClick={onOpenGoals}
            className="text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer whitespace-nowrap"
          >
            Ver todos ({allAlerts.length})
          </button>
        )}
      </div>

      <div className="divide-y divide-[#ECE2DD]">
        {visibleAlerts.map((alert) => {
          const payload = buildGoalCalendarPayload(alert.goal, boardItems, 'deadline');
          const gcalUrl = buildGoogleCalendarUrl(payload);
          const isSnoozing = snoozingId === alert.goal.id;
          const urgencyClasses =
            alert.urgency === 'overdue' || alert.urgency === 'today'
              ? 'text-[#965F61] font-semibold'
              : 'text-[#80636A] font-medium';

          return (
            <div key={alert.goal.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className={urgencyClasses}>{alert.urgencyLabel}</span>
                    <span aria-hidden="true" className="text-[#80636A]">
                      ·
                    </span>
                    <span className="text-[#80636A] tabular-nums">
                      {formatDatePtBr(alert.goal.target_date)}
                    </span>
                    <span aria-hidden="true" className="text-[#80636A]">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#80636A]">
                      {alert.isPrivate && (
                        <Lock className="w-3 h-3 text-[#B98283]" aria-hidden="true" />
                      )}
                      {alert.displayMeta}
                    </span>
                  </div>
                  <p className="font-serif text-[20px] font-medium text-[#383331] leading-snug truncate">
                    {alert.displayTitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCompleteGoal(alert.goal.id)}
                    className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-[10px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Concluir meta</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (isSnoozing) {
                        setSnoozingId(null);
                      } else {
                        setSnoozingId(alert.goal.id);
                        setCustomDate(addDaysToIsoDate(alert.goal.target_date, 7));
                      }
                    }}
                    className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-[#383331] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#80636A]" aria-hidden="true" />
                    <span>Adiar prazo</span>
                  </button>

                  <a
                    href={gcalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-[10px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                    <span>Google Agenda</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => downloadIcsFile(payload)}
                    aria-label={`Baixar evento .ics para ${alert.displayTitle}`}
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-[#80636A] hover:text-[#383331] text-xs cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>.ics</span>
                  </button>
                </div>
              </div>

              {isSnoozing && (
                <div className="p-3 rounded-[10px] bg-[#FAF6F2] border border-[#ECE2DD] flex flex-wrap items-center gap-2 animate-mova-in">
                  <span className="text-xs text-[#80636A]">Adiar para:</span>
                  <button
                    type="button"
                    onClick={() => {
                      onSnoozeGoal(alert.goal.id, addDaysToIsoDate(alert.goal.target_date, 7));
                      setSnoozingId(null);
                    }}
                    className="min-h-[32px] px-2.5 rounded-[8px] bg-[#FFFFFF] border border-[#E5D8D3] hover:border-[#B98283] text-xs text-[#383331] cursor-pointer"
                  >
                    +7 dias
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSnoozeGoal(alert.goal.id, addDaysToIsoDate(alert.goal.target_date, 30));
                      setSnoozingId(null);
                    }}
                    className="min-h-[32px] px-2.5 rounded-[8px] bg-[#FFFFFF] border border-[#E5D8D3] hover:border-[#B98283] text-xs text-[#383331] cursor-pointer"
                  >
                    +30 dias
                  </button>
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    aria-label="Nova data estimada"
                    className="min-h-[32px] px-2.5 rounded-[8px] bg-[#FFFFFF] border border-[#E5D8D3] text-xs text-[#383331]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customDate) return;
                      onSnoozeGoal(alert.goal.id, customDate);
                      setSnoozingId(null);
                    }}
                    className="min-h-[32px] px-3 rounded-[8px] bg-[#383331] text-[#FFFFFF] text-xs font-medium cursor-pointer"
                  >
                    Confirmar
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
