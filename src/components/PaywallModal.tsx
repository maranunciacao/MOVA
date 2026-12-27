import { useState } from 'react';
import { Check, Copy, CreditCard, Lock, QrCode, X } from 'lucide-react';
import type { BillingCycle, PaywallReason } from '../types/mova';

export const PREMIUM_PRICING = {
  monthlyPrice: 9.99,
  annualPrice: 99.9,
} as const;

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function getPremiumPricingSummary() {
  const annualFullCost = PREMIUM_PRICING.monthlyPrice * 12;
  const annualMonthlyEquivalent = PREMIUM_PRICING.annualPrice / 12;
  const annualSavingsAmount = Math.max(0, annualFullCost - PREMIUM_PRICING.annualPrice);
  const annualSavingsPercent = Math.round((annualSavingsAmount / annualFullCost) * 100);

  return {
    monthlyLabel: brlFormatter.format(PREMIUM_PRICING.monthlyPrice),
    annualLabel: brlFormatter.format(PREMIUM_PRICING.annualPrice),
    annualMonthlyLabel: brlFormatter.format(annualMonthlyEquivalent),
    annualSavingsLabel: brlFormatter.format(annualSavingsAmount),
    annualSavingsPercent,
  };
}

interface PaywallModalProps {
  isOpen: boolean;
  reason: PaywallReason;
  initialCycle?: BillingCycle;
  onClose: () => void;
  onConfirmPremium: (cycle: BillingCycle) => void;
}

const REASON_COPY: Record<PaywallReason, { kicker: string; title: string; subtitle: string }> = {
  boards_limit: {
    kicker: 'LIMITE DO PLANO GRATUITO',
    title: 'Crie quantos Vision Boards quiser',
    subtitle:
      'No plano Gratuito você pode ter 1 quadro ativo. Com o Premium, organize quadros por ano, projeto ou área da vida sem limites.',
  },
  goals_limit: {
    kicker: 'LIMITE DO PLANO GRATUITO',
    title: 'Expanda suas metas sem limites',
    subtitle:
      'Você já atingiu as 5 metas do plano Gratuito. Faça upgrade para o Premium e acompanhe todos os seus sonhos em um só lugar.',
  },
  hd_export: {
    kicker: 'RECURSO PREMIUM',
    title: 'Exporte seu quadro em alta definição',
    subtitle:
      'A exportação gratuita inclui marca d’água discreta. No Premium, baixe seu Vision Board em HD (2400 × 1560 px) e sem marca d’água.',
  },
  upgrade: {
    kicker: 'MOVA PREMIUM',
    title: 'Mais espaço para viver com intenção',
    subtitle:
      'Desbloqueie quadros ilimitados, metas sem limite e exportação PNG em HD para imprimir ou usar como papel de parede.',
  },
};

const DEMO_PIX_CODE =
  '00020126360014BR.GOV.BCB.PIX0114mova-demo-20275204000053039865802BR5904MOVA6009SAO PAULO62070503***6304DEMO';

export function PaywallModal({
  isOpen,
  reason,
  initialCycle = 'annual',
  onClose,
  onConfirmPremium,
}: PaywallModalProps) {
  const [cycle, setCycle] = useState<BillingCycle>(initialCycle);
  const [method, setMethod] = useState<'pix' | 'card'>('pix');
  const [cardName, setCardName] = useState('Marcela A.');
  const [cardLast4, setCardLast4] = useState('4242');
  const [pixCopied, setPixCopied] = useState(false);
  const [processing, setProcessing] = useState(false);

  if (!isOpen) return null;

  const copy = REASON_COPY[reason];
  const pricing = getPremiumPricingSummary();
  const priceText =
    cycle === 'annual' ? `${pricing.annualLabel}/ano` : `${pricing.monthlyLabel}/mês`;
  const equivalentText =
    cycle === 'annual'
      ? `Equivalente a ${pricing.annualMonthlyLabel}/mês (economia de ${pricing.annualSavingsPercent}% · ${pricing.annualSavingsLabel} no ano)`
      : 'Cancele quando quiser';

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_PIX_CODE);
      setPixCopied(true);
      window.setTimeout(() => setPixCopied(false), 2500);
    } catch {
      setPixCopied(true);
      window.setTimeout(() => setPixCopied(false), 2500);
    }
  };

  const handleConfirm = () => {
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      onConfirmPremium(cycle);
    }, 550);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-modal-title"
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-[#383331]/45 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="bg-[#FFFFFF] w-full sm:max-w-xl rounded-t-[24px] sm:rounded-[20px] p-6 sm:p-8 space-y-6 shadow-2xl max-h-[92dvh] overflow-y-auto animate-mova-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
              {copy.kicker}
            </p>
            <h2
              id="paywall-modal-title"
              className="font-serif text-[30px] sm:text-[34px] font-medium leading-[1.1] text-[#383331]"
            >
              {copy.title}
            </h2>
            <p className="text-sm text-[#80636A] leading-relaxed">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de planos"
            className="min-w-[42px] min-h-[42px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Comparison Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
          <div className="p-4 rounded-[14px] bg-[#FAF6F2] border border-[#ECE2DD] space-y-2.5">
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-xl text-[#383331]">Gratuito</span>
              <span className="text-xs font-medium text-[#80636A] tabular-nums">R$ 0</span>
            </div>
            <ul className="space-y-1.5 text-xs text-[#80636A]">
              <li>· 1 Vision Board ativo</li>
              <li>· Até 5 metas cadastradas</li>
              <li>· Exportação PNG com marca d’água</li>
            </ul>
          </div>

          <div className="p-4 rounded-[14px] bg-[#F5EAE7] border border-[#B98283]/60 space-y-2.5">
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-xl text-[#383331]">Premium</span>
              <span className="text-xs font-semibold text-[#965F61] tabular-nums">{priceText}</span>
            </div>
            <ul className="space-y-1.5 text-xs text-[#383331]">
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#B98283] shrink-0" aria-hidden="true" />
                Vision Boards ilimitados
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#B98283] shrink-0" aria-hidden="true" />
                Metas e etapas ilimitadas
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#B98283] shrink-0" aria-hidden="true" />
                Exportação HD sem marca d’água
              </li>
            </ul>
          </div>
        </div>

        {/* Toggle Mensal / Anual */}
        <div className="space-y-2 text-center">
          <div
            role="group"
            aria-label="Periodicidade da assinatura"
            className="inline-flex items-center p-1 rounded-[12px] bg-[#F5EFE9] border border-[#ECE2DD]"
          >
            <button
              type="button"
              onClick={() => setCycle('monthly')}
              className={`min-h-[40px] px-5 rounded-[9px] text-sm transition-colors cursor-pointer ${
                cycle === 'monthly'
                  ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                  : 'text-[#80636A] hover:text-[#383331]'
              }`}
            >
              Mensal · {pricing.monthlyLabel}
            </button>
            <button
              type="button"
              onClick={() => setCycle('annual')}
              className={`min-h-[40px] px-5 rounded-[9px] text-sm transition-colors cursor-pointer ${
                cycle === 'annual'
                  ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                  : 'text-[#80636A] hover:text-[#383331]'
              }`}
            >
              Anual · {pricing.annualLabel}
            </button>
          </div>
          <p className="text-xs text-[#80636A]">{equivalentText}</p>
        </div>

        {/* Simulação Pix / Cartão */}
        <div className="space-y-4 pt-3 border-t border-[#ECE2DD]">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMethod('pix')}
              className={`min-h-[44px] rounded-[12px] border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                method === 'pix'
                  ? 'bg-[#FAF6F2] border-[#B98283] text-[#383331]'
                  : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
              }`}
            >
              <QrCode className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
              <span>Pix (simulação)</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('card')}
              className={`min-h-[44px] rounded-[12px] border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                method === 'card'
                  ? 'bg-[#FAF6F2] border-[#B98283] text-[#383331]'
                  : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
              }`}
            >
              <CreditCard className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
              <span>Cartão (simulação)</span>
            </button>
          </div>

          {method === 'pix' ? (
            <div className="p-4 rounded-[14px] bg-[#FAF6F2] border border-[#ECE2DD] flex flex-col sm:flex-row items-center gap-4">
              {/* Decorative QR-like SVG illustration for demo */}
              <div
                aria-hidden="true"
                className="w-24 h-24 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] p-2 shrink-0 grid grid-cols-5 grid-rows-5 gap-1"
              >
                {[
                  1, 1, 1, 0, 1,
                  1, 0, 1, 1, 0,
                  1, 1, 0, 1, 1,
                  0, 1, 1, 0, 1,
                  1, 0, 1, 1, 1,
                ].map((filled, idx) => (
                  <span
                    key={idx}
                    className={`rounded-[2px] ${filled ? 'bg-[#383331]' : 'bg-[#F5EFE9]'}`}
                  />
                ))}
              </div>
              <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
                <p className="text-sm font-medium text-[#383331]">
                  Pagamento Pix instantâneo (simulado)
                </p>
                <p className="text-xs text-[#80636A] break-all line-clamp-2 font-mono">
                  {DEMO_PIX_CODE}
                </p>
                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#965F61] hover:text-[#383331] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pixCopied ? 'Código demo copiado' : 'Copiar código Pix demo'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-[14px] bg-[#FAF6F2] border border-[#ECE2DD] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="demo-card-name" className="text-xs text-[#80636A]">
                  Nome impresso (simulação)
                </label>
                <input
                  id="demo-card-name"
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full min-h-[40px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-sm text-[#383331]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="demo-card-last4" className="text-xs text-[#80636A]">
                  Final fictício (não insira cartão real)
                </label>
                <input
                  id="demo-card-last4"
                  type="text"
                  maxLength={4}
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full min-h-[40px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] px-3 text-sm text-[#383331] tabular-nums"
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={processing}
              className="w-full sm:flex-1 min-h-[48px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] disabled:opacity-65 text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
            >
              {processing
                ? 'Ativando modo Premium…'
                : method === 'pix'
                  ? `Simular pagamento Pix · ${priceText}`
                  : `Simular assinatura · ${priceText}`}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[48px] px-5 rounded-[12px] text-sm text-[#80636A] hover:text-[#383331] cursor-pointer"
            >
              Continuar no Gratuito
            </button>
          </div>

          {/* Prototype & LGPD Disclaimer */}
          <p className="flex items-start gap-2 text-[11px] text-[#80636A] leading-relaxed">
            <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#B98283]" aria-hidden="true" />
            <span>
              Aviso de protótipo e LGPD: esta cobrança é apenas uma simulação local. Nenhum pagamento real é processado e nenhum dado bancário ou pessoal é enviado a servidores externos.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
