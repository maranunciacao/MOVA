import type { BoardItem, Goal } from '../types/mova';
import { PRIVATE_DEADLINE_LABEL, isGoalPrivate } from './calendar';

export type DeadlineUrgency = 'overdue' | 'today' | 'tomorrow' | 'week' | 'upcoming';

export interface GoalDeadlineAlert {
  goal: Goal;
  daysLeft: number;
  urgency: DeadlineUrgency;
  urgencyLabel: string;
  isPrivate: boolean;
  displayTitle: string;
  displayMeta: string;
  matchesConfiguredReminder: boolean;
}

export function addDaysToIsoDate(baseIso: string | null, days: number): string {
  const today = new Date();
  let date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (baseIso) {
    const parts = baseIso.slice(0, 10).split('-').map(Number);
    if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
      const parsed = new Date(parts[0], parts[1] - 1, parts[2]);
      if (parsed > date) {
        date = parsed;
      }
    }
  }
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysUntilDate(isoDate: string, reference = new Date()): number | null {
  const parts = isoDate.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getGoalDeadlineAlerts(
  goals: Goal[],
  boardItems: BoardItem[],
  windowDays = 30,
  reference = new Date(),
): GoalDeadlineAlert[] {
  const alerts: GoalDeadlineAlert[] = [];

  for (const goal of goals) {
    if (goal.status === 'completed' || goal.status === 'paused') continue;
    if (!goal.target_date) continue;

    const daysLeft = getDaysUntilDate(goal.target_date, reference);
    if (daysLeft === null || daysLeft > windowDays) continue;

    const configuredOffsets =
      Array.isArray(goal.reminder_offsets) && goal.reminder_offsets.length > 0
        ? goal.reminder_offsets
        : [7, 1, 0];
    const maxOffset = Math.max(...configuredOffsets);
    const matchesConfiguredReminder = daysLeft <= 0 || daysLeft <= maxOffset;

    let urgency: DeadlineUrgency = 'upcoming';
    let urgencyLabel = `Em ${daysLeft} dias`;

    if (daysLeft < 0) {
      urgency = 'overdue';
      const absDays = Math.abs(daysLeft);
      urgencyLabel = absDays === 1 ? 'Venceu ontem' : `Passou ${absDays} dias`;
    } else if (daysLeft === 0) {
      urgency = 'today';
      urgencyLabel = 'Prazo hoje';
    } else if (daysLeft === 1) {
      urgency = 'tomorrow';
      urgencyLabel = 'Amanhã';
    } else if (daysLeft <= 7) {
      urgency = 'week';
      urgencyLabel = `Faltam ${daysLeft} dias`;
    }

    const isPrivate = isGoalPrivate(goal, boardItems);

    alerts.push({
      goal,
      daysLeft,
      urgency,
      urgencyLabel,
      isPrivate,
      displayTitle: isPrivate ? PRIVATE_DEADLINE_LABEL : goal.title,
      displayMeta: isPrivate ? 'Meta privada · detalhes ocultos' : goal.category,
      matchesConfiguredReminder,
    });
  }

  return alerts.sort((a, b) => a.daysLeft - b.daysLeft);
}
