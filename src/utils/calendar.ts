import { isNativeApp, shareNativeFile } from '../lib/native';
import type { BoardItem, Goal } from '../types/mova';

export type CalendarEventKind = 'next_step' | 'deadline';

export const PRIVATE_NEXT_STEP_LABEL = 'Bloco pessoal · MOVA';
export const PRIVATE_DEADLINE_LABEL = 'Check-in de meta · MOVA';

export const REMINDER_OFFSET_OPTIONS: { days: number; label: string }[] = [
  { days: 7, label: '7 dias antes' },
  { days: 1, label: '1 dia antes' },
  { days: 0, label: 'No dia' },
];

export function isGoalPrivate(goal: Goal, boardItems: BoardItem[]): boolean {
  if (goal.is_private) return true;
  if (!goal.board_item_id) return false;
  const linked = boardItems.find((item) => item.id === goal.board_item_id);
  return Boolean(linked?.is_private);
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatDateCompact(date: Date): string {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`;
}

function formatDateTimeCompact(date: Date): string {
  return `${formatDateCompact(date)}T${pad2(date.getHours())}${pad2(date.getMinutes())}00`;
}

function formatUtcStamp(date = new Date()): string {
  return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T${pad2(
    date.getUTCHours(),
  )}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`;
}

function parseIsoDateLocal(isoDate: string): Date | null {
  const parts = isoDate.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function slugifyFilename(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export interface GoalCalendarPayload {
  kind: CalendarEventKind;
  isPrivate: boolean;
  title: string;
  description: string;
  isAllDay: boolean;
  start: Date;
  end: Date;
  reminderOffsets: number[];
  filename: string;
}

export interface BuildCalendarOptions {
  customDateIso?: string;
  stepTitle?: string;
}

export function buildGoalCalendarPayload(
  goal: Goal,
  boardItems: BoardItem[],
  kind: CalendarEventKind,
  customDateIsoOrOptions?: string | BuildCalendarOptions,
): GoalCalendarPayload {
  const options: BuildCalendarOptions =
    typeof customDateIsoOrOptions === 'string'
      ? { customDateIso: customDateIsoOrOptions }
      : (customDateIsoOrOptions ?? {});
  const isPrivate = isGoalPrivate(goal, boardItems);
  const reminderOffsets =
    Array.isArray(goal.reminder_offsets) && goal.reminder_offsets.length > 0
      ? goal.reminder_offsets
      : [7, 1, 0];

  if (kind === 'next_step') {
    const base = options.customDateIso ? parseIsoDateLocal(options.customDateIso) : null;
    const start = base ?? new Date();
    if (!base) {
      start.setDate(start.getDate() + 1);
    }
    start.setHours(9, 0, 0, 0);
    const end = new Date(start.getTime() + 15 * 60 * 1000);

    const specificStep = options.stepTitle?.trim();
    const stepText = specificStep || goal.next_15min_step?.trim();
    const title = isPrivate
      ? PRIVATE_NEXT_STEP_LABEL
      : stepText
        ? `15 min · ${stepText}`
        : `15 min · ${goal.title}`;

    const descriptionLines = isPrivate
      ? [
          'Bloco pessoal de 15 minutos reservado no seu ritmo.',
          'Abra o MOVA para visualizar os detalhes protegidos.',
        ]
      : [
          `Meta: ${goal.title} (${goal.category})`,
          specificStep
            ? `Etapa agendada: ${specificStep}`
            : stepText
              ? `Próximo passo de 15 min: ${stepText}`
              : '',
          goal.completion_criteria?.trim()
            ? `Critério de conclusão: ${goal.completion_criteria.trim()}`
            : '',
          'Reservado com calma via MOVA.',
        ].filter(Boolean);

    return {
      kind,
      isPrivate,
      title,
      description: descriptionLines.join('\n'),
      isAllDay: false,
      start,
      end,
      reminderOffsets: [0],
      filename: isPrivate
        ? 'mova-bloco-pessoal.ics'
        : specificStep
          ? `mova-etapa-${slugifyFilename(specificStep) || slugifyFilename(goal.title) || 'meta'}.ics`
          : `mova-15min-${slugifyFilename(goal.title) || 'meta'}.ics`,
    };
  }

  // Deadline / completion check-in event
  const parsedDeadline = goal.target_date ? parseIsoDateLocal(goal.target_date) : null;
  const start = parsedDeadline ?? new Date();
  if (!parsedDeadline) {
    start.setDate(start.getDate() + 7);
  }
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const title = isPrivate ? PRIVATE_DEADLINE_LABEL : `Prazo da meta · ${goal.title}`;

  const descriptionLines = isPrivate
    ? [
        'Check-in de prazo reservado no MOVA.',
        'Os detalhes desta meta foram mantidos em privado.',
      ]
    : [
        `Meta: ${goal.title} (${goal.category})`,
        goal.completion_criteria?.trim()
          ? `Critério de conclusão: ${goal.completion_criteria.trim()}`
          : '',
        goal.next_15min_step?.trim()
          ? `Último passo sugerido (15 min): ${goal.next_15min_step.trim()}`
          : '',
        'Lembrete criado no MOVA.',
      ].filter(Boolean);

  return {
    kind,
    isPrivate,
    title,
    description: descriptionLines.join('\n'),
    isAllDay: true,
    start,
    end,
    reminderOffsets,
    filename: isPrivate
      ? 'mova-checkin-meta.ics'
      : `mova-prazo-${slugifyFilename(goal.title) || 'meta'}.ics`,
  };
}

export function buildGoogleCalendarUrl(payload: GoalCalendarPayload): string {
  const dates = payload.isAllDay
    ? `${formatDateCompact(payload.start)}/${formatDateCompact(payload.end)}`
    : `${formatDateTimeCompact(payload.start)}/${formatDateTimeCompact(payload.end)}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: payload.title,
    dates,
    details: payload.description,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(payload: GoalCalendarPayload): string {
  const uid = `mova-${payload.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@mova.local`;
  const stamp = formatUtcStamp();

  const dtStartLine = payload.isAllDay
    ? `DTSTART;VALUE=DATE:${formatDateCompact(payload.start)}`
    : `DTSTART:${formatDateTimeCompact(payload.start)}`;
  const dtEndLine = payload.isAllDay
    ? `DTEND;VALUE=DATE:${formatDateCompact(payload.end)}`
    : `DTEND:${formatDateTimeCompact(payload.end)}`;

  const alarmBlocks = payload.reminderOffsets.flatMap((days) => {
    const trigger = payload.isAllDay
      ? days === 0
        ? 'TRIGGER:PT9H'
        : `TRIGGER:-P${days}D`
      : days === 0
        ? 'TRIGGER:PT0M'
        : `TRIGGER:-P${days}D`;
    return [
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(payload.title)}`,
      trigger,
      'END:VALARM',
    ];
  });

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MOVA//Metas e Intencao//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    dtStartLine,
    dtEndLine,
    `SUMMARY:${escapeIcsText(payload.title)}`,
    `DESCRIPTION:${escapeIcsText(payload.description)}`,
    payload.isPrivate ? 'CLASS:PRIVATE' : 'CLASS:PUBLIC',
    ...alarmBlocks,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

export function downloadIcsFile(payload: GoalCalendarPayload): void {
  if (typeof document === 'undefined') return;
  const ics = buildIcsContent(payload);
  if (isNativeApp) {
    void shareNativeFile({ filename: payload.filename, content: ics, title: payload.title });
    return;
  }
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = payload.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
