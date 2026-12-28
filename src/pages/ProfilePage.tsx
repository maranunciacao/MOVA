import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Download,
  EyeOff,
  FileText,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { APP_META, ENABLE_PREMIUM_PAYWALL } from '../config/appConfig';
import { getPremiumPricingSummary } from '../components/PaywallModal';
import {
  exportDatabaseJson,
  getActiveUser,
  importDatabaseJson,
  isPremiumUser,
} from '../services/storage';
import type { MovaDatabase, PaywallReason, PlanTier } from '../types/mova';

interface ProfilePageProps {
  db: MovaDatabase;
  onUpdateUser: (updates: {
    name?: string;
    email?: string;
    intention_phrase?: string;
    focus_year?: number;
    privacy_mask_enabled?: boolean;
  }) => void;
  onSetPlan: (plan: PlanTier) => void;
  onOpenPaywall: (reason: PaywallReason) => void;
  onImportDatabase: (nextDb: MovaDatabase) => void;
  onOpenLegal: (page: 'privacidade' | 'termos') => void;
  onLogout: () => void;
  onResetAll: () => void;
  onDeleteAccountAndData: () => void;
}

export function ProfilePage({
  db,
  onUpdateUser,
  onSetPlan,
  onOpenPaywall,
  onImportDatabase,
  onOpenLegal,
  onLogout,
  onResetAll,
  onDeleteAccountAndData,
}: ProfilePageProps) {
  const user = getActiveUser(db);
  const isPremium = isPremiumUser(user);
  const pricing = getPremiumPricingSummary();
  const importInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [intention, setIntention] = useState(user.intention_phrase);
  const [focusYear, setFocusYear] = useState(String(user.focus_year));
  const [savedMsg, setSavedMsg] = useState('');
  const [backupNotice, setBackupNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null,
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setIntention(user.intention_phrase);
    setFocusYear(String(user.focus_year));
  }, [user.name, user.email, user.intention_phrase, user.focus_year]);

  useEffect(() => {
    if (!isDeleteModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsDeleteModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDeleteModalOpen]);

  const initial = (name.trim()[0] || user.name.trim()[0] || 'M').toUpperCase();

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const parsedYear = Number(focusYear);
    onUpdateUser({
      name: name.trim() || 'Visitante',
      email: email.trim(),
      intention_phrase: intention.trim() || 'Um passo de cada vez. Uma vida com intenção.',
      focus_year: Number.isFinite(parsedYear) && parsedYear >= 2024 ? parsedYear : 2027,
    });
    setSavedMsg('Suas informações foram salvas.');
    window.setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleExport = () => {
    const json = exportDatabaseJson(db);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mova-backup-${user.focus_year}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setBackupNotice({ kind: 'ok', text: 'Backup JSON exportado com sucesso.' });
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importDatabaseJson(text);
      if (result.ok) {
        onImportDatabase(result.db);
        setBackupNotice({
          kind: 'ok',
          text: 'Backup restaurado com sucesso! Todos os seus quadros e metas foram atualizados.',
        });
      } else {
        setBackupNotice({ kind: 'error', text: result.error });
      }
    } catch {
      setBackupNotice({
        kind: 'error',
        text: 'Não foi possível ler este arquivo. Tente novamente.',
      });
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  return (
    <div className="p-6 lg:p-10 animate-mova-in space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#80636A]">
            MINHA CONTA
          </p>
          <h1 className="font-serif text-[34px] sm:text-[40px] font-medium leading-[1.1] text-[#383331]">
            Perfil
          </h1>
          <p className="text-[15px] text-[#80636A] leading-relaxed">
            Personalize seu espaço, gerencie sua privacidade e controle seus dados neste dispositivo.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-sm text-[#80636A] hover:text-[#383331] transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
          <span>Sair</span>
        </button>
      </header>

      {/* Plan Switcher Card (apenas quando ENABLE_PREMIUM_PAYWALL estiver ativo na V1.1+) */}
      {ENABLE_PREMIUM_PAYWALL && (
        <section aria-labelledby="plan-switcher-heading" className="mova-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p
                id="plan-switcher-heading"
                className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]"
              >
                PLANO ATUAL
              </p>
              <h2 className="font-serif text-[28px] font-medium text-[#383331] leading-tight">
                {isPremium
                  ? `MOVA Premium (${user.billing_cycle === 'annual' ? `${pricing.annualLabel}/ano · equiv. ${pricing.annualMonthlyLabel}/mês` : `${pricing.monthlyLabel}/mês`})`
                  : 'MOVA Gratuito'}
              </h2>
              <p className="text-sm text-[#80636A]">
                {isPremium
                  ? 'Vision Boards ilimitados, metas sem limite e exportação PNG em HD sem marca d’água.'
                  : `1 Vision Board, até 5 metas e exportação com marca d’água. Premium por ${pricing.monthlyLabel}/mês ou ${pricing.annualLabel}/ano (-${pricing.annualSavingsPercent}%).`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div
                role="group"
                aria-label="Seletor de plano"
                className="inline-flex items-center p-1 rounded-[12px] bg-[#F5EFE9] border border-[#ECE2DD]"
              >
                <button
                  type="button"
                  onClick={() => onSetPlan('free')}
                  className={`min-h-[38px] px-4 rounded-[9px] text-sm transition-colors cursor-pointer ${
                    !isPremium
                      ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                      : 'text-[#80636A] hover:text-[#383331]'
                  }`}
                >
                  Free
                </button>
                <button
                  type="button"
                  onClick={() => onSetPlan('premium')}
                  className={`min-h-[38px] px-4 rounded-[9px] text-sm transition-colors cursor-pointer ${
                    isPremium
                      ? 'bg-[#B98283] text-[#FFFFFF] font-medium shadow-xs'
                      : 'text-[#80636A] hover:text-[#383331]'
                  }`}
                >
                  Premium
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenPaywall('upgrade')}
                className="min-h-[42px] px-4 rounded-[12px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                Ver planos
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Dedicated LGPD Privacy & Quick Visual Masking Card */}
      <section aria-labelledby="privacy-lgpd-heading" className="mova-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p
              id="privacy-lgpd-heading"
              className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]"
            >
              PRIVACIDADE LOCAL · LGPD
            </p>
            <h2 className="font-serif text-[26px] font-medium text-[#383331] leading-tight">
              Seus dados ficam só com você
            </h2>
            <p className="text-sm text-[#80636A] leading-relaxed">
              Na versão {APP_META.version}, o MOVA guarda quadros, metas, fotos escolhidas e páginas do diário exclusivamente no seu dispositivo — sem coleta de dados de cartão, sem anúncios e sem compartilhamento para publicidade.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#ECE2DD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-[12px] bg-[#F2E8E4] text-[#B98283] flex items-center justify-center shrink-0 mt-0.5">
              <EyeOff className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-[#383331]">
                Bloqueio visual para itens sensíveis
              </p>
              <p className="text-xs text-[#80636A] leading-relaxed tabular-nums">
                {db.board_items.filter((i) => i.is_private).length}{' '}
                {db.board_items.filter((i) => i.is_private).length === 1
                  ? 'item privado protegido'
                  : 'itens privados protegidos'}{' '}
                · Quando ativo, oculta automaticamente imagens e títulos sensíveis no Vision Board e em compartilhamentos.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={user.privacy_mask_enabled !== false}
            onClick={() =>
              onUpdateUser({
                privacy_mask_enabled: user.privacy_mask_enabled === false,
              })
            }
            className={`min-h-[42px] px-4 rounded-[12px] border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              user.privacy_mask_enabled !== false
                ? 'bg-[#383331] border-[#383331] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] border-[#E5D8D3] text-[#80636A] hover:text-[#383331]'
            }`}
          >
            {user.privacy_mask_enabled !== false ? 'Mascaramento ativo' : 'Ativar mascaramento'}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-start">
        {/* Profile Form */}
        <form onSubmit={handleSave} className="mova-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-[#ECE2DD]">
            <span className="w-14 h-14 rounded-full bg-[#E8D5D0] text-[#383331] font-serif text-2xl font-semibold flex items-center justify-center shrink-0">
              {initial}
            </span>
            <div>
              <h2 className="font-serif text-[26px] font-medium text-[#383331] leading-tight">
                {user.name || 'Seu espaço'}
              </h2>
              <p className="text-xs text-[#80636A]">
                {user.email || 'Perfil local no dispositivo'} · Ciclo {user.focus_year}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="text-xs font-medium text-[#80636A]">
                Nome ou apelido
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como prefere ser chamada"
                className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-year" className="text-xs font-medium text-[#80636A]">
                Ano em foco
              </label>
              <input
                id="profile-year"
                type="number"
                min={2024}
                max={2035}
                value={focusYear}
                onChange={(e) => setFocusYear(e.target.value)}
                className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-email" className="text-xs font-medium text-[#80636A]">
              E-mail (opcional)
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] placeholder:text-[#80636A]/60"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-intention" className="text-xs font-medium text-[#80636A]">
              Frase de intenção
            </label>
            <textarea
              id="profile-intention"
              rows={2}
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              className="w-full rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#383331] resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-[#80636A] min-h-[1rem]">{savedMsg}</span>
            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
            >
              Salvar perfil
            </button>
          </div>
        </form>

        {/* Data & Backup Card */}
        <section className="mova-card p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <h2 className="font-serif text-[24px] font-medium text-[#383331]">
              Seus dados neste dispositivo
            </h2>
            <p className="text-sm text-[#80636A] leading-relaxed">
              Faça backup antes de desinstalar o app ou trocar de aparelho.
            </p>
          </div>

          <dl className="divide-y divide-[#ECE2DD] text-sm">
            <div className="py-2.5 flex justify-between">
              <dt className="text-[#80636A]">Vision Boards</dt>
              <dd className="text-[#383331] tabular-nums">{db.vision_boards.length}</dd>
            </div>
            <div className="py-2.5 flex justify-between">
              <dt className="text-[#80636A]">Itens nos quadros</dt>
              <dd className="text-[#383331] tabular-nums">{db.board_items.length}</dd>
            </div>
            <div className="py-2.5 flex justify-between">
              <dt className="text-[#80636A]">Metas</dt>
              <dd className="text-[#383331] tabular-nums">{db.goals.length}</dd>
            </div>
            <div className="py-2.5 flex justify-between">
              <dt className="text-[#80636A]">Etapas cadastradas</dt>
              <dd className="text-[#383331] tabular-nums">{db.goal_steps.length}</dd>
            </div>
            <div className="py-2.5 flex justify-between">
              <dt className="text-[#80636A]">Registros no diário</dt>
              <dd className="text-[#383331] tabular-nums">{db.journal_entries.length}</dd>
            </div>
          </dl>

          <div className="space-y-3 pt-2">
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleExport}
              className="w-full min-h-[44px] rounded-[12px] bg-[#F2E8E4] hover:bg-[#E8D5D0] text-[#383331] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#B98283]" strokeWidth={1.7} aria-hidden="true" />
              Exportar cópia (JSON)
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-[#383331] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#80636A]" strokeWidth={1.7} aria-hidden="true" />
              Importar cópia (JSON)
            </button>

            {backupNotice && (
              <p
                className={`text-xs leading-relaxed p-3 rounded-[10px] border ${
                  backupNotice.kind === 'ok'
                    ? 'bg-[#FAF6F2] border-[#B98283]/40 text-[#383331]'
                    : 'bg-[#FBF3F3] border-[#B98283] text-[#965F61]'
                }`}
              >
                {backupNotice.text}
              </p>
            )}

            {confirmReset ? (
              <div className="p-4 rounded-[12px] bg-[#FAF6F2] border border-[#E5D8D3] space-y-3">
                <p className="text-xs text-[#383331] leading-relaxed">
                  Deseja restaurar os exemplos iniciais do MOVA? Esta ação substitui seus registros atuais neste dispositivo.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                    }}
                    className="flex-1 min-h-[40px] rounded-[10px] bg-[#965F61] text-[#FFFFFF] text-xs font-medium cursor-pointer"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 min-h-[40px] rounded-[10px] border border-[#E5D8D3] bg-[#FFFFFF] text-[#80636A] text-xs font-medium cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] hover:bg-[#FAF6F2] text-[#80636A] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                Restaurar dados iniciais
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Legal & Account Deletion Section */}
      <section aria-labelledby="legal-heading" className="mova-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p
              id="legal-heading"
              className="text-[11px] font-semibold tracking-[0.18em] text-[#80636A]"
            >
              DOCUMENTOS E TRANSPARÊNCIA · V{APP_META.version}
            </p>
            <h2 className="font-serif text-[24px] font-medium text-[#383331]">
              Política de Privacidade e Termos de Uso
            </h2>
            <p className="text-sm text-[#80636A] leading-relaxed">
              Atualizado em {APP_META.legalUpdatedAt} · Em conformidade com a LGPD (Lei nº 13.709/2018).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="#/privacidade"
              onClick={(e) => {
                e.preventDefault();
                onOpenLegal('privacidade');
              }}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-sm text-[#383331] font-medium transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 text-[#B98283]" strokeWidth={1.7} aria-hidden="true" />
              <span>Política de Privacidade</span>
            </a>
            <a
              href="#/termos"
              onClick={(e) => {
                e.preventDefault();
                onOpenLegal('termos');
              }}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-sm text-[#383331] font-medium transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4 text-[#80636A]" strokeWidth={1.7} aria-hidden="true" />
              <span>Termos de Uso</span>
            </a>
          </div>
        </div>

        <div className="pt-5 border-t border-[#ECE2DD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5 max-w-xl">
            <p className="text-sm font-medium text-[#383331]">
              Exclusão definitiva de conta e dados
            </p>
            <p className="text-xs text-[#80636A] leading-relaxed">
              Apaga imediatamente todos os seus quadros, fotos enviadas, metas, etapas, revisões semanais, registros do diário e preferências salvas neste dispositivo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[12px] border border-[#965F61]/55 bg-[#FBF3F3] hover:bg-[#F5E3E3] text-[#965F61] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
            <span>Excluir minha conta e todos os dados</span>
          </button>
        </div>
      </section>

      {/* Confirmation Modal: Delete Account & All Data */}
      {isDeleteModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-modal-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#383331]/45 backdrop-blur-xs p-0 sm:p-4"
        >
          <div className="bg-[#FFFFFF] w-full sm:max-w-md rounded-t-[24px] sm:rounded-[20px] p-6 sm:p-7 space-y-5 shadow-xl animate-mova-in">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#965F61]">
                  Ação irreversível
                </p>
                <h2
                  id="delete-account-modal-title"
                  className="font-serif text-[26px] font-medium leading-tight text-[#383331]"
                >
                  Excluir minha conta e todos os dados?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                aria-label="Fechar confirmação"
                className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-[#80636A] leading-relaxed">
              Todos os seus Vision Boards, imagens enviadas, metas, etapas, revisões semanais, páginas do diário e preferências salvas neste dispositivo serão apagados permanentemente e você voltará para a tela inicial.
            </p>

            <p className="text-xs text-[#80636A] leading-relaxed p-3 rounded-[10px] bg-[#FAF6F2] border border-[#ECE2DD]">
              Recomendamos exportar uma cópia JSON antes de confirmar, caso deseje guardar seus registros.
            </p>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="min-h-[44px] px-5 rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-sm font-medium text-[#383331] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  onDeleteAccountAndData();
                }}
                className="min-h-[44px] px-5 rounded-[12px] bg-[#965F61] hover:bg-[#7F4D4F] text-sm font-medium text-[#FFFFFF] cursor-pointer"
              >
                Sim, apagar tudo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
