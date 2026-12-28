import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Lock,
  RotateCcw,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ENABLE_PREMIUM_PAYWALL } from '../config/appConfig';
import { getPremiumPricingSummary } from './PaywallModal';
import {
  getActiveUser,
  getItemsForBoard,
  getPrimaryVisionBoard,
  isPremiumUser,
} from '../services/storage';
import type { MovaDatabase, PaywallReason } from '../types/mova';
import {
  SHARE_FORMAT_SPECS,
  buildShareFilename,
  downloadCanvasAsPng,
  generateShareCaption,
  loadSavedShareHandle,
  renderShareCardToCanvas,
  saveShareHandle,
  shareCanvasOrDownload,
  type ShareFormat,
  type ShareMode,
  type ShareSealStyle,
} from '../utils/shareCardGenerator';

export interface ShareModalProps {
  isOpen: boolean;
  db: MovaDatabase;
  initialMode: ShareMode;
  initialGoalId?: string | null;
  onClose: () => void;
  onRequirePaywall: (reason: PaywallReason) => void;
}

const MODE_OPTIONS: { key: ShareMode; label: string }[] = [
  { key: 'vision_board', label: 'Meu Vision Board' },
  { key: 'progress', label: 'Marco de Evolução' },
  { key: 'achievement', label: 'Conquista' },
];

export function ShareModal({
  isOpen,
  db,
  initialMode,
  initialGoalId = null,
  onClose,
  onRequirePaywall,
}: ShareModalProps) {
  const user = getActiveUser(db);
  const isPremium = isPremiumUser(user);
  const pricing = useMemo(() => getPremiumPricingSummary(), []);

  const board = getPrimaryVisionBoard(db);
  const boardItems = useMemo(() => getItemsForBoard(db, board.id), [db, board.id]);

  const completedGoals = useMemo(
    () =>
      db.goals
        .filter((g) => g.status === 'completed')
        .sort((a, b) => (b.completed_at || '').localeCompare(a.completed_at || '')),
    [db.goals],
  );

  const [mode, setMode] = useState<ShareMode>(initialMode);
  const [format, setFormat] = useState<ShareFormat>('stories');
  const [selectedGoalId, setSelectedGoalId] = useState<string>(
    initialGoalId ?? completedGoals[0]?.id ?? '',
  );
  const [handleOrUrl, setHandleOrUrl] = useState<string>(() => loadSavedShareHandle());
  const [sealStyle, setSealStyle] = useState<ShareSealStyle>(isPremium ? 'minimal' : 'discrete');
  const [highDefinition, setHighDefinition] = useState<boolean>(isPremium);
  const [caption, setCaption] = useState<string>('');
  const [captionEdited, setCaptionEdited] = useState<boolean>(false);

  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [rendering, setRendering] = useState<boolean>(false);
  const [busyAction, setBusyAction] = useState<'share' | 'download' | null>(null);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderSeqRef = useRef<number>(0);

  // Sync mode/goal when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    if (initialGoalId) {
      setSelectedGoalId(initialGoalId);
    } else if (completedGoals.length > 0 && !completedGoals.some((g) => g.id === selectedGoalId)) {
      setSelectedGoalId(completedGoals[0].id);
    }
    setSealStyle(isPremium ? 'minimal' : 'discrete');
    setHighDefinition(isPremium);
    setCaptionEdited(false);
    setFeedback('');
    setCopiedCaption(false);
  }, [isOpen, initialMode, initialGoalId, isPremium, completedGoals]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep selected plan defaults synchronized if user upgrades while modal is open
  useEffect(() => {
    if (!isPremium) {
      setSealStyle('discrete');
      setHighDefinition(false);
    }
  }, [isPremium]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const activeGoal = useMemo(() => {
    if (!selectedGoalId) return completedGoals[0] ?? null;
    return (
      db.goals.find((g) => g.id === selectedGoalId) ??
      completedGoals[0] ??
      null
    );
  }, [selectedGoalId, db.goals, completedGoals]);

  const suggestedCaption = useMemo(
    () =>
      generateShareCaption({
        mode,
        db,
        board,
        goal: activeGoal,
        handleOrUrl,
      }),
    [mode, db, board, activeGoal, handleOrUrl],
  );

  useEffect(() => {
    if (!captionEdited) {
      setCaption(suggestedCaption);
    }
  }, [suggestedCaption, captionEdited]);

  // Persist handle changes cleanly
  const handleHandleChange = (value: string) => {
    setHandleOrUrl(value);
    saveShareHandle(value);
  };

  // Private items protection counter for active mode
  const hiddenPrivateCount = useMemo(() => {
    if (mode === 'vision_board') {
      return boardItems.filter((item) => Boolean(item.is_private)).length;
    }
    if (mode === 'achievement' && activeGoal?.board_item_id) {
      const linked = db.board_items.find((i) => i.id === activeGoal.board_item_id);
      return linked?.is_private ? 1 : 0;
    }
    return 0;
  }, [mode, boardItems, activeGoal, db.board_items]);

  // Live Canvas render whenever options change
  useEffect(() => {
    if (!isOpen) return;
    const currentSeq = ++renderSeqRef.current;
    setRendering(true);

    const timer = window.setTimeout(async () => {
      const canvas = await renderShareCardToCanvas({
        mode,
        format,
        db,
        board,
        boardItems,
        goal: activeGoal,
        handleOrUrl,
        isPremium,
        sealStyle: isPremium ? sealStyle : 'discrete',
        highDefinition: isPremium && highDefinition,
      });

      if (renderSeqRef.current !== currentSeq) return;
      canvasRef.current = canvas;
      try {
        setPreviewDataUrl(canvas.toDataURL('image/png'));
      } catch {
        setPreviewDataUrl('');
      }
      setRendering(false);
    }, 90);

    return () => window.clearTimeout(timer);
  }, [
    isOpen,
    mode,
    format,
    db,
    board,
    boardItems,
    activeGoal,
    handleOrUrl,
    isPremium,
    sealStyle,
    highDefinition,
  ]);

  if (!isOpen) return null;

  const formatSpec = SHARE_FORMAT_SPECS[format];
  const exportScale = isPremium && highDefinition ? 1.5 : 1;
  const exportWidth = Math.round(formatSpec.width * exportScale);
  const exportHeight = Math.round(formatSpec.height * exportScale);

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((curr) => (curr === msg ? '' : curr));
    }, 4000);
  };

  const ensureCanvasReady = async (): Promise<HTMLCanvasElement> => {
    if (canvasRef.current && !rendering) return canvasRef.current;
    const canvas = await renderShareCardToCanvas({
      mode,
      format,
      db,
      board,
      boardItems,
      goal: activeGoal,
      handleOrUrl,
      isPremium,
      sealStyle: isPremium ? sealStyle : 'discrete',
      highDefinition: isPremium && highDefinition,
    });
    canvasRef.current = canvas;
    return canvas;
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
    } catch {
      // Fallback visual confirmation if clipboard API is unavailable
    }
    setCopiedCaption(true);
    flash('Legenda copiada para colar onde você quiser.');
    window.setTimeout(() => setCopiedCaption(false), 2600);
  };

  const handleShare = async () => {
    setBusyAction('share');
    try {
      const canvas = await ensureCanvasReady();
      const filename = buildShareFilename({
        mode,
        format,
        isPremium,
        highDefinition: isPremium && highDefinition,
      });
      const result = await shareCanvasOrDownload({
        canvas,
        filename,
        caption,
        title:
          mode === 'vision_board'
            ? board.title
            : mode === 'progress'
              ? 'Meu Marco de Evolução · mova.'
              : activeGoal?.title || 'Conquista Desbloqueada · mova.',
      });

      if (result === 'shared') {
        flash('Arte compartilhada com sucesso.');
      } else if (result === 'downloaded') {
        flash('PNG baixado. Seu navegador não abriu o menu nativo de compartilhamento.');
      } else if (result === 'error') {
        flash('Não foi possível gerar o PNG agora. Tente novamente.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadOnly = async () => {
    setBusyAction('download');
    try {
      const canvas = await ensureCanvasReady();
      const filename = buildShareFilename({
        mode,
        format,
        isPremium,
        highDefinition: isPremium && highDefinition,
      });
      const ok = await downloadCanvasAsPng(canvas, filename);
      flash(
        ok
          ? isPremium && highDefinition
            ? `PNG em HD (${exportWidth} × ${exportHeight} px) baixado.`
            : `PNG (${exportWidth} × ${exportHeight} px) baixado.`
          : 'Não foi possível baixar o PNG.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const modeTitle =
    mode === 'vision_board'
      ? 'Meu Vision Board'
      : mode === 'progress'
        ? 'Marco de Evolução'
        : 'Conquista Desbloqueada';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#383331]/45 backdrop-blur-xs p-0 sm:p-5"
    >
      <div className="bg-[#FFFFFF] w-full sm:max-w-5xl rounded-t-[24px] sm:rounded-[22px] shadow-2xl max-h-[94dvh] flex flex-col overflow-hidden animate-mova-in">
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1 rounded-full bg-[#E5D8D3] mx-auto mt-2.5 shrink-0" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-4 sm:pt-6 pb-4 border-b border-[#ECE2DD] shrink-0">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
              COMPARTILHAR · {formatSpec.ratioLabel}
            </p>
            <h2
              id="share-modal-title"
              className="font-serif text-[28px] sm:text-[32px] font-medium leading-[1.1] text-[#383331]"
            >
              {modeTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de compartilhamento"
            className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] hover:text-[#383331] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
          {/* Left: Live Editorial Preview */}
          <div className="bg-[#EFE8E2] p-6 sm:p-8 flex flex-col items-center justify-center gap-4 border-b lg:border-b-0 lg:border-r border-[#E5D8D3]">
            <div
              className={`relative w-full flex items-center justify-center transition-all duration-200 ${
                format === 'stories' ? 'max-w-[290px] aspect-[9/16]' : 'max-w-[330px] aspect-[4/5]'
              }`}
            >
              {previewDataUrl ? (
                <img
                  src={previewDataUrl}
                  alt={`Prévia da arte ${modeTitle} em formato ${formatSpec.label}`}
                  className={`w-full h-full object-contain rounded-[14px] shadow-[0_18px_42px_-16px_rgba(56,51,49,0.28)] transition-opacity duration-200 ${
                    rendering ? 'opacity-60' : 'opacity-100'
                  }`}
                />
              ) : (
                <div className="w-full h-full rounded-[14px] bg-[#F5EFE9] border border-[#E5D8D3] flex items-center justify-center text-sm text-[#80636A]">
                  Preparando arte…
                </div>
              )}
              {rendering && (
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-[10px] bg-[#383331]/78 text-[#FFFFFF] text-[11px] font-medium whitespace-nowrap"
                >
                  Atualizando prévia…
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#80636A] tabular-nums">
              <span>{formatSpec.label}</span>
              <span aria-hidden="true">·</span>
              <span>
                {exportWidth} × {exportHeight} px
              </span>
              <span aria-hidden="true">·</span>
              <span>PNG</span>
            </div>

            {hiddenPrivateCount > 0 && (
              <p className="flex items-center gap-2 text-xs text-[#383331] text-center max-w-xs leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#B98283] shrink-0" aria-hidden="true" />
                <span>
                  {hiddenPrivateCount === 1
                    ? '1 item privado foi ocultado automaticamente desta arte.'
                    : `${hiddenPrivateCount} itens privados foram ocultados automaticamente desta arte.`}
                </span>
              </p>
            )}
          </div>

          {/* Right: Controls */}
          <div className="p-6 sm:p-8 flex flex-col gap-6">
            {/* Mode Selector */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#80636A]">Modelo da arte</p>
              <div
                role="group"
                aria-label="Modelo da arte de compartilhamento"
                className="flex flex-wrap gap-2"
              >
                {MODE_OPTIONS.map((opt) => {
                  const active = mode === opt.key;
                  const disabledAchievement =
                    opt.key === 'achievement' && completedGoals.length === 0;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={disabledAchievement}
                      onClick={() => {
                        setMode(opt.key);
                        setCaptionEdited(false);
                      }}
                      className={`min-h-[40px] px-4 rounded-[12px] text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-[#383331] text-[#FFFFFF] font-medium'
                          : 'bg-[#FAF6F2] text-[#80636A] border border-[#E5D8D3] hover:text-[#383331]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {completedGoals.length === 0 && mode !== 'achievement' && (
                <p className="text-[11px] text-[#80636A]">
                  Conclua uma meta para liberar o modelo "Conquista".
                </p>
              )}
            </div>

            {/* Completed Goal Selector (when in Achievement mode) */}
            {mode === 'achievement' && completedGoals.length > 0 && (
              <div className="space-y-1.5">
                <label
                  htmlFor="share-goal-select"
                  className="text-xs font-medium text-[#80636A]"
                >
                  Meta concluída em destaque
                </label>
                <select
                  id="share-goal-select"
                  value={activeGoal?.id ?? ''}
                  onChange={(e) => {
                    setSelectedGoalId(e.target.value);
                    setCaptionEdited(false);
                  }}
                  className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                >
                  {completedGoals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title} · {g.category}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Format Selector */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#80636A]">Formato</p>
              <div
                role="group"
                aria-label="Formato da imagem"
                className="grid grid-cols-2 gap-2.5"
              >
                {(['stories', 'feed'] as ShareFormat[]).map((fmt) => {
                  const active = format === fmt;
                  const spec = SHARE_FORMAT_SPECS[fmt];
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormat(fmt)}
                      className={`min-h-[46px] px-4 rounded-[12px] border text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        active
                          ? 'bg-[#F5EAE7] border-[#B98283] text-[#383331] font-medium'
                          : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
                      }`}
                    >
                      <span className="truncate">{spec.label}</span>
                      <span className="text-xs tabular-nums shrink-0 opacity-80">
                        {spec.ratioLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Signature Handle / URL */}
            <div className="space-y-1.5">
              <label
                htmlFor="share-handle-input"
                className="text-xs font-medium text-[#80636A]"
              >
                Assinatura discreta no rodapé (URL ou @perfil)
              </label>
              <input
                id="share-handle-input"
                type="text"
                maxLength={42}
                value={handleOrUrl}
                onChange={(e) => handleHandleChange(e.target.value)}
                placeholder="Ex.: mova.app ou @seuperfil"
                className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
              />
            </div>

            {/* Export Quality Controls */}
            {ENABLE_PREMIUM_PAYWALL ? (
              <div className="pt-4 border-t border-[#ECE2DD] space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-medium text-[#80636A]">
                    Selo e qualidade da exportação
                  </p>
                  <span className="text-[11px] text-[#80636A] tabular-nums">
                    {isPremium ? 'Plano Premium' : 'Gratuito · R$ 0'}
                  </span>
                </div>

                {isPremium ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div
                      role="group"
                      aria-label="Estilo do selo MOVA"
                      className="flex items-center p-1 rounded-[12px] bg-[#F5EFE9]"
                    >
                      <button
                        type="button"
                        onClick={() => setSealStyle('minimal')}
                        className={`flex-1 min-h-[38px] px-2.5 rounded-[9px] text-xs transition-colors whitespace-nowrap cursor-pointer ${
                          sealStyle === 'minimal'
                            ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                            : 'text-[#80636A] hover:text-[#383331]'
                        }`}
                      >
                        Selo minimalista
                      </button>
                      <button
                        type="button"
                        onClick={() => setSealStyle('discrete')}
                        className={`flex-1 min-h-[38px] px-2.5 rounded-[9px] text-xs transition-colors whitespace-nowrap cursor-pointer ${
                          sealStyle === 'discrete'
                            ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                            : 'text-[#80636A] hover:text-[#383331]'
                        }`}
                      >
                        Selo discreto
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-pressed={highDefinition}
                      onClick={() => setHighDefinition((prev) => !prev)}
                      className={`min-h-[46px] px-4 rounded-[12px] border text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        highDefinition
                          ? 'bg-[#F5EAE7] border-[#B98283] text-[#383331]'
                          : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
                      }`}
                    >
                      <span>Exportação HD (1,5×)</span>
                      <span>{highDefinition ? 'Ativa' : 'Padrão'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
                    <p className="text-xs text-[#80636A] leading-relaxed">
                      O plano Gratuito inclui o selo discreto{' '}
                      <span className="font-medium text-[#383331]">mova.</span> na imagem. No
                      Premium ({pricing.monthlyLabel}/mês ou {pricing.annualLabel}/ano), você
                      alterna para selo minimalista e exportação HD.
                    </p>
                    <button
                      type="button"
                      onClick={() => onRequirePaywall('hd_export')}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-[12px] border border-[#B98283] text-[#965F61] hover:bg-[#F5EAE7] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Liberar HD</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="pt-4 border-t border-[#ECE2DD] flex items-center justify-between gap-3">
                <p className="text-xs text-[#80636A]">
                  Exportação PNG limpa em alta resolução, sem marca d’água.
                </p>
                <span className="text-xs font-medium text-[#383331] tabular-nums whitespace-nowrap">
                  {exportWidth} × {exportHeight} px
                </span>
              </div>
            )}

            {/* Ready Caption */}
            <div className="pt-4 border-t border-[#ECE2DD] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="share-caption-textarea"
                  className="text-xs font-medium text-[#80636A]"
                >
                  Legenda pronta (pt-BR)
                </label>
                {captionEdited && (
                  <button
                    type="button"
                    onClick={() => {
                      setCaptionEdited(false);
                      setCaption(suggestedCaption);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-[#80636A] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    Restaurar
                  </button>
                )}
              </div>

              <textarea
                id="share-caption-textarea"
                rows={4}
                value={caption}
                onChange={(e) => {
                  setCaption(e.target.value);
                  setCaptionEdited(true);
                }}
                className="w-full rounded-[12px] border border-[#E5D8D3] bg-[#FAF7F4] px-3.5 py-2.5 text-sm text-[#383331] leading-relaxed resize-none focus:bg-[#FFFFFF] focus:border-[#B98283] outline-none transition-colors"
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-xs font-medium text-[#383331] transition-colors cursor-pointer"
                >
                  {copiedCaption ? (
                    <Check className="w-3.5 h-3.5 text-[#B98283]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#80636A]" aria-hidden="true" />
                  )}
                  <span>{copiedCaption ? 'Legenda copiada' : 'Copiar legenda'}</span>
                </button>
                {feedback && (
                  <p className="text-xs text-[#965F61] text-right leading-snug" aria-live="polite">
                    {feedback}
                  </p>
                )}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleShare}
                disabled={busyAction !== null}
                className="flex-1 min-h-[48px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] disabled:opacity-60 text-[#FFFFFF] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                <span>{busyAction === 'share' ? 'Preparando arte…' : 'Compartilhar'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadOnly}
                disabled={busyAction !== null}
                className="min-h-[48px] px-5 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] hover:bg-[#FAF6F2] disabled:opacity-60 text-[#383331] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#80636A]" strokeWidth={1.7} aria-hidden="true" />
                <span>{busyAction === 'download' ? 'Baixando…' : 'Baixar PNG'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
