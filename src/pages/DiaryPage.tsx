import { useState, type FormEvent } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import {
  MICRO_ACTIONS_BY_CATEGORY,
  QUICK_CHECKIN_OPTIONS,
  pickAffirmationForCheckIn,
  type QuickCheckInOption,
} from '../data/wellness';
import { formatDatePtBr, type CreateJournalEntryInput } from '../services/storage';
import { GOAL_CATEGORIES } from '../types/mova';
import type { GoalCategory, JournalMood, MovaDatabase } from '../types/mova';

interface DiaryPageProps {
  db: MovaDatabase;
  onAddEntry: (input: CreateJournalEntryInput) => void;
  onDeleteEntry: (entryId: string) => void;
  onOpenWeeklyReview?: () => void;
}

const MOOD_OPTIONS: { key: JournalMood; label: string }[] = [
  { key: 'calma', label: 'Calma' },
  { key: 'animada', label: 'Animada' },
  { key: 'cansada', label: 'Cansada' },
  { key: 'ansiosa', label: 'Ansiosa' },
  { key: 'serena', label: 'Serena' },
  { key: 'focada', label: 'Focada' },
  { key: 'grata', label: 'Grata' },
  { key: 'reflexiva', label: 'Reflexiva' },
];

const DAILY_AFFIRMATIONS: string[] = [
  'Eu avanço no meu próprio tempo, com constância e gentileza.',
  'Minhas escolhas de hoje constroem a vida tranquila que desejo viver.',
  'Eu mereço clareza, descanso e espaço para celebrar pequenos passos.',
  'Estou aberta a aprender, crescer e acolher novas possibilidades com calma.',
  'Minha energia é preciosa e eu a direciono para o que realmente importa.',
  'Tudo o que é meu encontra caminho com leveza e presença.',
];

const QUICK_PROMPTS: string[] = [
  'O que me trouxe paz hoje?',
  'Qual foi o meu pequeno avanço?',
  'O que eu escolho soltar antes de dormir?',
];

export function DiaryPage({
  db,
  onAddEntry,
  onDeleteEntry,
  onOpenWeeklyReview,
}: DiaryPageProps) {
  const [affirmationIdx, setAffirmationIdx] = useState(() => new Date().getDate() % DAILY_AFFIRMATIONS.length);
  const [affirmationDraft, setAffirmationDraft] = useState(DAILY_AFFIRMATIONS[affirmationIdx]);

  const [mood, setMood] = useState<JournalMood>('calma');
  const [quickCheckInKey, setQuickCheckInKey] = useState<QuickCheckInOption['key'] | null>(null);
  const [checkInSeed, setCheckInSeed] = useState(0);
  const [microArea, setMicroArea] = useState<GoalCategory>('Saúde e autocuidado');
  const [title, setTitle] = useState('');
  const [gratitude, setGratitude] = useState('');
  const [content, setContent] = useState('');
  const [filterMood, setFilterMood] = useState<'todas' | JournalMood>('todas');
  const [feedback, setFeedback] = useState('');

  const handleQuickCheckIn = (option: QuickCheckInOption) => {
    const nextSeed = quickCheckInKey === option.key ? checkInSeed + 1 : 0;
    const pulled = pickAffirmationForCheckIn(option.key, nextSeed);
    setQuickCheckInKey(option.key);
    setCheckInSeed(nextSeed);
    setMood(option.mood);
    setAffirmationDraft(pulled);
    setFeedback(`Afirmação sugerida para quem está se sentindo ${option.label.toLowerCase()}.`);
    window.setTimeout(() => {
      setFeedback((curr) =>
        curr.startsWith('Afirmação sugerida') ? '' : curr,
      );
    }, 3500);
  };

  const handleRotateAffirmation = () => {
    const nextIdx = (affirmationIdx + 1) % DAILY_AFFIRMATIONS.length;
    setAffirmationIdx(nextIdx);
    setQuickCheckInKey(null);
    setAffirmationDraft(DAILY_AFFIRMATIONS[nextIdx]);
  };

  const handleInsertPrompt = (prompt: string) => {
    setContent((prev) => (prev.trim() ? `${prev.trim()}\n\n${prompt}\n` : `${prompt}\n`));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!content.trim() && !gratitude.trim() && !affirmationDraft.trim()) {
      setFeedback('Escreva uma afirmação, gratidão ou reflexão para salvar.');
      return;
    }

    onAddEntry({
      mood,
      title: title.trim() || 'Registro do dia',
      affirmation: affirmationDraft.trim(),
      gratitude: gratitude.trim(),
      content: content.trim(),
    });

    setTitle('');
    setGratitude('');
    setContent('');
    setFeedback('Página salva no seu diário.');
    window.setTimeout(() => setFeedback(''), 3200);
  };

  const filteredEntries =
    filterMood === 'todas'
      ? db.journal_entries
      : db.journal_entries.filter((e) => e.mood === filterMood);

  return (
    <div className="p-6 lg:p-10 animate-mova-in space-y-8">
      <header className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#80636A]">
          DIÁRIO PESSOAL
        </p>
        <h1 className="font-serif text-[34px] sm:text-[40px] font-medium leading-[1.1] text-[#383331]">
          Afirmações, gratidão e calma
        </h1>
        <p className="text-[15px] text-[#80636A] leading-relaxed">
          Reserve alguns minutos para cultivar afirmações diárias, reconhecer motivos de gratidão e registrar reflexões rápidas.
        </p>
      </header>

      {/* Check-in rápido de 1 toque + Afirmação do dia destaque */}
      <section aria-labelledby="daily-affirmation-heading" className="mova-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p
              id="daily-affirmation-heading"
              className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]"
            >
              {quickCheckInKey
                ? `CHECK-IN · ${quickCheckInKey.toUpperCase()}`
                : 'AFIRMAÇÃO DIÁRIA'}
            </p>
            <p className="font-serif italic text-[24px] sm:text-[28px] text-[#383331] leading-snug">
              “{affirmationDraft || DAILY_AFFIRMATIONS[affirmationIdx]}”
            </p>
          </div>
          <button
            type="button"
            onClick={handleRotateAffirmation}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[12px] bg-[#F5EFE9] hover:bg-[#E8D5D0] text-[#383331] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-[#B98283]" strokeWidth={1.7} aria-hidden="true" />
            <span>Outra afirmação</span>
          </button>
        </div>

        <div className="pt-4 border-t border-[#ECE2DD] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#80636A]">
              Check-in emocional de 1 toque:
            </span>
            <div role="group" aria-label="Check-in emocional rápido" className="flex flex-wrap gap-2">
              {QUICK_CHECKIN_OPTIONS.map((option) => {
                const active = quickCheckInKey === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleQuickCheckIn(option)}
                    className={`min-h-[38px] px-4 rounded-[12px] text-xs sm:text-sm border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#B98283] border-[#B98283] text-[#FFFFFF] font-medium'
                        : 'bg-[#FAF6F2] border-[#E5D8D3] text-[#383331] hover:bg-[#F2E8E4]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Micro-ação sugerida por área */}
      <section aria-label="Micro-ação sugerida por área" className="mova-card p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#B98283]">
            MICRO-AÇÃO SUGERIDA · {microArea.toUpperCase()}
          </p>
          <button
            type="button"
            onClick={() => {
              const suggestion = MICRO_ACTIONS_BY_CATEGORY[microArea];
              setContent((prev) =>
                prev.trim()
                  ? `${prev.trim()}\n\nMicro-ação (${microArea}): ${suggestion}`
                  : `Micro-ação (${microArea}): ${suggestion}`,
              );
              setFeedback('Micro-ação adicionada à sua reflexão.');
              window.setTimeout(() => setFeedback(''), 2800);
            }}
            className="text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer whitespace-nowrap"
          >
            Usar na reflexão
          </button>
        </div>

        <p className="text-sm text-[#383331] leading-relaxed">
          {MICRO_ACTIONS_BY_CATEGORY[microArea]}
        </p>

        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5">
          {GOAL_CATEGORIES.map((cat) => {
            const active = microArea === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setMicroArea(cat)}
                className={`min-h-[34px] px-3 rounded-[10px] text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#383331] text-[#FFFFFF] font-medium'
                    : 'bg-[#FAF6F2] text-[#80636A] border border-[#E5D8D3] hover:text-[#383331]'
                }`}
              >
                {cat === 'Saúde e autocuidado' ? 'Saúde' : cat}
              </button>
            );
          })}
        </div>
      </section>

      {onOpenWeeklyReview && (
        <div className="mova-card p-5 flex flex-wrap items-center justify-between gap-3 bg-[#FAF6F2]/80">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#B98283]">
              Revisão semanal · 3 perguntas
            </p>
            <p className="text-sm text-[#383331]">
              Reserve 3 minutos para refletir sobre o que fez por você, o que desviou seu foco e o próximo passo.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenWeeklyReview}
            className="min-h-[38px] px-4 rounded-[10px] bg-[#E8D5D0] hover:bg-[#DFC5C1] text-[#383331] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            Fazer revisão semanal
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
        {/* Composer Form */}
        <form onSubmit={handleSubmit} className="mova-card p-6 sm:p-7 space-y-5">
          {/* Mood selector */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-[#80636A]">Como você se sente agora?</label>
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((option) => {
                const active = mood === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setMood(option.key)}
                    className={`min-h-[40px] px-4 rounded-[12px] text-sm border transition-colors cursor-pointer ${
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
          </div>

          {/* Affirmation input */}
          <div className="space-y-1.5">
            <label htmlFor="diary-affirmation" className="text-xs font-medium text-[#80636A]">
              Sua afirmação para hoje
            </label>
            <input
              id="diary-affirmation"
              type="text"
              value={affirmationDraft}
              onChange={(e) => setAffirmationDraft(e.target.value)}
              placeholder="Escreva uma afirmação em tempo presente..."
              className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
            />
          </div>

          {/* Gratitude input */}
          <div className="space-y-1.5">
            <label htmlFor="diary-gratitude" className="text-xs font-medium text-[#80636A]">
              Gratidão do dia
            </label>
            <input
              id="diary-gratitude"
              type="text"
              value={gratitude}
              onChange={(e) => {
                setGratitude(e.target.value);
                if (feedback) setFeedback('');
              }}
              placeholder="Uma ou mais alegrias pelas quais você é grata hoje..."
              className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
            />
          </div>

          {/* Quick Reflection title & body */}
          <div className="space-y-1.5">
            <label htmlFor="diary-title" className="text-xs font-medium text-[#80636A]">
              Título curto (opcional)
            </label>
            <input
              id="diary-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Manhã de clareza"
              className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="diary-content" className="text-xs font-medium text-[#80636A]">
                Reflexão rápida
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleInsertPrompt(prompt)}
                    className="text-[11px] text-[#80636A] underline underline-offset-2 hover:text-[#B98283] cursor-pointer"
                  >
                    + {prompt}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="diary-content"
              rows={4}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (feedback) setFeedback('');
              }}
              placeholder="Escreva com leveza sobre seu dia..."
              className="w-full rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 py-3 text-sm text-[#383331] placeholder:text-[#80636A]/60 resize-none leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[#80636A] min-h-[1rem]">{feedback}</span>
            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
            >
              Salvar página
            </button>
          </div>
        </form>

        {/* Entries History */}
        <section aria-label="Suas páginas salvas" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-[26px] font-medium text-[#383331]">
              Suas páginas
            </h2>
            <select
              aria-label="Filtrar páginas por humor"
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value as 'todas' | JournalMood)}
              className="min-h-[38px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-xs text-[#383331]"
            >
              <option value="todas">Todos os estados</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="mova-card p-6 space-y-2">
              <p className="font-serif text-xl text-[#383331]">
                {db.journal_entries.length === 0
                  ? 'Seu caderno aguarda o primeiro registro'
                  : 'Nenhuma página com este filtro'}
              </p>
              <p className="text-sm text-[#80636A] leading-relaxed">
                Cada afirmação, gratidão e reflexão fica salva localmente neste dispositivo.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEntries.map((entry) => {
                const moodLabel =
                  MOOD_OPTIONS.find((m) => m.key === entry.mood)?.label ?? entry.mood;
                return (
                  <article key={entry.id} className="mova-card p-6 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-xs text-[#80636A] tabular-nums">
                          {formatDatePtBr(entry.entry_date)} · {moodLabel}
                        </p>
                        <h3 className="font-serif text-[23px] font-medium text-[#383331] leading-snug">
                          {entry.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={`Excluir registro ${entry.title}`}
                        className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#80636A] hover:text-[#383331] hover:bg-[#F5EFE9] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                      </button>
                    </div>

                    {entry.affirmation && (
                      <p className="font-serif italic text-[17px] text-[#B98283] leading-snug">
                        “{entry.affirmation}”
                      </p>
                    )}

                    {entry.content && (
                      <p className="text-sm text-[#383331]/90 leading-relaxed whitespace-pre-wrap">
                        {entry.content}
                      </p>
                    )}

                    {entry.gratitude && (
                      <p className="text-xs text-[#80636A] pt-2 border-t border-[#ECE2DD]">
                        Gratidão · {entry.gratitude}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
