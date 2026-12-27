import { useState, type FormEvent } from 'react';
import { Check, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import {
  formatDatePtBr,
  getCurrentWeekStartIso,
  type SaveWeeklyReviewInput,
} from '../services/storage';
import type { WeeklyReview } from '../types/mova';

interface WeeklyReviewCardProps {
  reviews: WeeklyReview[];
  onSaveReview: (input: SaveWeeklyReviewInput) => void;
  onDeleteReview?: (reviewId: string) => void;
}

export function WeeklyReviewCard({
  reviews,
  onSaveReview,
  onDeleteReview,
}: WeeklyReviewCardProps) {
  const currentWeekStart = getCurrentWeekStartIso();
  const currentReview = reviews.find((r) => r.week_start === currentWeekStart) ?? null;

  const [didForMyself, setDidForMyself] = useState(currentReview?.did_for_myself ?? '');
  const [whatDistractedMe, setWhatDistractedMe] = useState(
    currentReview?.what_distracted_me ?? '',
  );
  const [oneStepThisWeek, setOneStepThisWeek] = useState(
    currentReview?.one_step_this_week ?? '',
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!didForMyself.trim() && !whatDistractedMe.trim() && !oneStepThisWeek.trim()) {
      return;
    }
    onSaveReview({
      week_start: currentWeekStart,
      did_for_myself: didForMyself,
      what_distracted_me: whatDistractedMe,
      one_step_this_week: oneStepThisWeek,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3200);
  };

  const pastReviews = reviews.filter((r) => r.week_start !== currentWeekStart);

  return (
    <section aria-labelledby="weekly-review-heading" className="mova-card p-6 sm:p-8 space-y-5">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
          CLAREZA EM 3 MINUTOS · SEMANA DE {formatDatePtBr(currentWeekStart).toUpperCase()}
        </p>
        <h2
          id="weekly-review-heading"
          className="font-serif text-[26px] sm:text-[28px] font-medium text-[#383331] leading-tight"
        >
          Revisão semanal curta
        </h2>
        <p className="text-sm text-[#80636A]">
          Três respostas sinceras para realinhar sua semana sem autocobrança.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="review-did" className="text-xs font-medium text-[#383331]">
            1. O que fiz por mim esta semana?
          </label>
          <textarea
            id="review-did"
            rows={2}
            value={didForMyself}
            onChange={(e) => {
              setDidForMyself(e.target.value);
              if (savedNotice) setSavedNotice(false);
            }}
            placeholder="Um cuidado, avanço ou limite respeitado..."
            className="w-full rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#383331] placeholder:text-[#80636A]/60 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="review-distracted" className="text-xs font-medium text-[#383331]">
            2. O que me desviou do meu foco?
          </label>
          <textarea
            id="review-distracted"
            rows={2}
            value={whatDistractedMe}
            onChange={(e) => {
              setWhatDistractedMe(e.target.value);
              if (savedNotice) setSavedNotice(false);
            }}
            placeholder="Cansaço, pedidos de fora, urgências que não eram suas..."
            className="w-full rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#383331] placeholder:text-[#80636A]/60 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="review-step" className="text-xs font-medium text-[#383331]">
            3. Qual é o 1 passo da semana?
          </label>
          <input
            id="review-step"
            type="text"
            value={oneStepThisWeek}
            onChange={(e) => {
              setOneStepThisWeek(e.target.value);
              if (savedNotice) setSavedNotice(false);
            }}
            placeholder="Um único passo possível e concreto..."
            className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#965F61] min-h-[20px]">
            {savedNotice && (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Revisão da semana salva localmente.
              </>
            )}
            {!savedNotice && currentReview && (
              <span className="text-[#80636A]">
                Última atualização: {formatDatePtBr(currentReview.updated_at)}
              </span>
            )}
          </span>

          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
          >
            {currentReview ? 'Atualizar revisão' : 'Salvar revisão'}
          </button>
        </div>
      </form>

      {pastReviews.length > 0 && (
        <div className="pt-4 border-t border-[#ECE2DD] space-y-3">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            aria-expanded={showHistory}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#80636A] hover:text-[#383331] cursor-pointer"
          >
            <span>Revisões anteriores ({pastReviews.length})</span>
            {showHistory ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {showHistory && (
            <div className="space-y-3 animate-mova-in">
              {pastReviews.map((review) => (
                <div
                  key={review.id}
                  className="p-4 rounded-[12px] bg-[#FAF6F2] border border-[#ECE2DD] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium text-[#80636A] tabular-nums">
                      Semana de {formatDatePtBr(review.week_start)}
                    </p>
                    {onDeleteReview && (
                      <button
                        type="button"
                        onClick={() => onDeleteReview(review.id)}
                        aria-label={`Excluir revisão da semana de ${formatDatePtBr(review.week_start)}`}
                        className="p-1 text-[#80636A] hover:text-[#383331] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  {review.did_for_myself && (
                    <p className="text-xs text-[#383331]">
                      <span className="font-medium text-[#80636A]">Fiz por mim:</span>{' '}
                      {review.did_for_myself}
                    </p>
                  )}
                  {review.what_distracted_me && (
                    <p className="text-xs text-[#383331]">
                      <span className="font-medium text-[#80636A]">Desvios:</span>{' '}
                      {review.what_distracted_me}
                    </p>
                  )}
                  {review.one_step_this_week && (
                    <p className="text-xs text-[#383331]">
                      <span className="font-medium text-[#965F61]">1 passo:</span>{' '}
                      {review.one_step_this_week}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
