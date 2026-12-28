import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Plus, Shield, X } from 'lucide-react';
import { GOAL_CATEGORIES } from '../types/mova';
import type { GoalCategory } from '../types/mova';

interface QuarterFocusCardProps {
  focusAreas: GoalCategory[];
  monthlyNoItems: string[];
  onSaveFocusAreas: (areas: GoalCategory[]) => void;
  onSaveMonthlyNoItems: (items: string[]) => void;
  onOpenCategory?: (category: GoalCategory) => void;
  onEditFocus?: () => void;
  compact?: boolean;
  summaryOnly?: boolean;
}

const NO_SUGGESTIONS: string[] = [
  'Reuniões sem pauta definida',
  'Assumir demandas de última hora',
  'Comparação nas redes sociais',
  'Dizer sim por culpa',
];

function shortCategoryLabel(cat: GoalCategory): string {
  return cat === 'Saúde e autocuidado' ? 'Saúde' : cat;
}

export function QuarterFocusCard({
  focusAreas,
  monthlyNoItems,
  onSaveFocusAreas,
  onSaveMonthlyNoItems,
  onOpenCategory,
  onEditFocus,
  compact = false,
  summaryOnly = false,
}: QuarterFocusCardProps) {
  const [editingAreas, setEditingAreas] = useState(false);
  const [noDraft, setNoDraft] = useState('');
  const [showNoInput, setShowNoInput] = useState(false);

  const toggleArea = (category: GoalCategory) => {
    if (focusAreas.includes(category)) {
      onSaveFocusAreas(focusAreas.filter((c) => c !== category));
      return;
    }
    if (focusAreas.length >= 3) return;
    onSaveFocusAreas([...focusAreas, category]);
  };

  const handleAddNoItem = (event?: FormEvent, preset?: string) => {
    event?.preventDefault();
    const clean = (preset ?? noDraft).trim();
    if (!clean) return;
    if (monthlyNoItems.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      setNoDraft('');
      return;
    }
    onSaveMonthlyNoItems([...monthlyNoItems, clean]);
    setNoDraft('');
    setShowNoInput(false);
  };

  const handleRemoveNoItem = (index: number) => {
    onSaveMonthlyNoItems(monthlyNoItems.filter((_, idx) => idx !== index));
  };

  if (summaryOnly) {
    return (
      <section
        aria-labelledby="quarter-focus-heading"
        className="mova-card px-5 py-4 sm:px-6 sm:py-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p
              id="quarter-focus-heading"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#B98283]"
            >
              <Shield className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>FOCO DO TRIMESTRE</span>
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {focusAreas.length > 0 ? (
                focusAreas.map((cat, idx) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onOpenCategory?.(cat)}
                    className="inline-flex items-center gap-1.5 min-h-[30px] px-3 rounded-[10px] bg-[#FAF6F2] border border-[#ECE2DD] hover:border-[#B98283] text-xs font-medium text-[#383331] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="mova-num text-[11px] text-[#B98283]">0{idx + 1}</span>
                    <span>{shortCategoryLabel(cat)}</span>
                  </button>
                ))
              ) : (
                <span className="text-xs text-[#80636A]">
                  Nenhuma área prioritária definida ainda.
                </span>
              )}
            </div>
          </div>

          {onEditFocus && (
            <button
              type="button"
              onClick={onEditFocus}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Editar foco</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="pt-2.5 border-t border-[#ECE2DD] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#80636A]">
          <span className="font-medium text-[#383331] whitespace-nowrap">
            Limites do mês:
          </span>
          {monthlyNoItems.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {monthlyNoItems.slice(0, 3).map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-[8px] bg-[#FAF7F4] border border-[#ECE2DD] text-[11px] text-[#383331]"
                >
                  <span className="text-[#965F61] font-medium mr-1">Não:</span>
                  <span className="truncate max-w-[200px]">{item}</span>
                </span>
              ))}
              {monthlyNoItems.length > 3 && (
                <span className="mova-num text-[11px] text-[#80636A]">
                  +{monthlyNoItems.length - 3}
                </span>
              )}
            </div>
          ) : (
            <span>Nenhum limite registrado ainda — proteja sua energia em Metas.</span>
          )}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="quarter-focus-heading" className="mova-card p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
            <Shield className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
            BLINDAGEM DE FOCO · FOCO DO TRIMESTRE
          </p>
          <h2
            id="quarter-focus-heading"
            className="font-serif text-[25px] sm:text-[28px] font-medium text-[#383331] leading-tight"
          >
            {focusAreas.length > 0
              ? 'Suas 3 áreas prioritárias'
              : 'Escolha até 3 áreas para proteger sua energia'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setEditingAreas((prev) => !prev)}
          className="text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer whitespace-nowrap"
        >
          {editingAreas ? 'Concluir escolha' : `Ajustar prioridades (${focusAreas.length}/3)`}
        </button>
      </div>

      {/* Selected priority areas or picker */}
      {editingAreas ? (
        <div className="space-y-2.5 animate-mova-in">
          <p className="text-xs text-[#80636A]">
            Selecione até 3 frentes para manter clareza neste trimestre ({focusAreas.length}/3).
          </p>
          <div className="flex flex-wrap gap-2">
            {GOAL_CATEGORIES.map((cat) => {
              const selected = focusAreas.includes(cat);
              const disabled = !selected && focusAreas.length >= 3;
              return (
                <button
                  key={cat}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleArea(cat)}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] text-xs border transition-colors ${
                    selected
                      ? 'bg-[#B98283] border-[#B98283] text-[#FFFFFF] font-medium cursor-pointer'
                      : disabled
                        ? 'bg-[#FAF6F2] border-[#ECE2DD] text-[#80636A]/50 cursor-not-allowed'
                        : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#383331] hover:border-[#B98283] cursor-pointer'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />}
                  <span>{shortCategoryLabel(cat)}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : focusAreas.length > 0 ? (
        <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3`}>
          {focusAreas.map((cat, idx) => (
            <button
              key={cat}
              type="button"
              onClick={() => onOpenCategory?.(cat)}
              className={`p-3.5 rounded-[12px] border border-[#ECE2DD] bg-[#FAF6F2] text-left flex items-baseline justify-between gap-2 transition-colors ${
                onOpenCategory ? 'hover:border-[#B98283] cursor-pointer' : 'cursor-default'
              }`}
            >
              <span className="font-serif text-[20px] font-medium text-[#383331] leading-snug truncate">
                {shortCategoryLabel(cat)}
              </span>
              <span className="text-[11px] font-medium text-[#B98283] tabular-nums shrink-0">
                0{idx + 1}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#80636A]">
          Toque em “Ajustar prioridades” para destacar até 3 áreas que merecem sua atenção agora.
        </p>
      )}

      {/* O que vou dizer NÃO neste mês */}
      <div className="pt-4 border-t border-[#ECE2DD] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-[#383331]">
              O que vou dizer NÃO neste mês
            </p>
            {!compact && (
              <p className="text-xs text-[#80636A]">
                Limites gentis para evitar sobrecarga de demandas externas.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowNoInput((prev) => !prev)}
            className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-xs font-medium text-[#383331] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
            <span>Adicionar limite</span>
          </button>
        </div>

        {showNoInput && (
          <form onSubmit={handleAddNoItem} className="space-y-2.5 animate-mova-in">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={noDraft}
                onChange={(e) => setNoDraft(e.target.value)}
                placeholder="Ex.: Aceitar tarefas fora do combinado..."
                aria-label="O que você vai dizer não neste mês"
                className="flex-1 min-h-[40px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-sm text-[#383331] placeholder:text-[#80636A]/60"
                autoFocus
              />
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-[10px] bg-[#383331] hover:bg-[#2A2624] text-[#FFFFFF] text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                Salvar
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NO_SUGGESTIONS.filter(
                (s) => !monthlyNoItems.some((item) => item.toLowerCase() === s.toLowerCase()),
              ).map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => handleAddNoItem(undefined, sug)}
                  className="text-[11px] px-2.5 py-1 rounded-[8px] bg-[#FAF6F2] border border-[#E5D8D3] text-[#80636A] hover:text-[#383331] hover:border-[#B98283] cursor-pointer"
                >
                  + {sug}
                </button>
              ))}
            </div>
          </form>
        )}

        {monthlyNoItems.length > 0 ? (
          <ul className="space-y-1.5">
            {monthlyNoItems.map((item, idx) => (
              <li
                key={`${item}-${idx}`}
                className="flex items-center justify-between gap-3 py-1.5 px-3 rounded-[10px] bg-[#FAF7F4] border border-[#ECE2DD]"
              >
                <span className="text-xs sm:text-sm text-[#383331] leading-snug">
                  <span className="font-medium text-[#965F61] mr-1.5">Não:</span>
                  {item}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveNoItem(idx)}
                  aria-label={`Remover limite ${item}`}
                  className="min-w-[28px] min-h-[28px] rounded-full flex items-center justify-center text-[#80636A] hover:text-[#383331] hover:bg-[#ECE2DD] shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          !showNoInput && (
            <p className="text-xs text-[#80636A]">
              Nenhum limite registrado ainda neste mês. Proteger seu tempo também é cuidar dos seus sonhos.
            </p>
          )
        )}
      </div>
    </section>
  );
}
