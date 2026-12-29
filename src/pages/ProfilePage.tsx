import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  Download,
  EyeOff,
  FileText,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { APP_META, ENABLE_PREMIUM_PAYWALL } from '../config/appConfig';
import { getPremiumPricingSummary } from '../components/PaywallModal';
import { useTheme } from '../contexts/ThemeContext';
import { getProviderDisplayName, type AuthProviderId } from '../lib/firebase';
import { downloadBackup } from '../utils/downloadBackup';
import { compressImageFileToDataUrl } from '../utils/exportBoardPng';
import {
  getActiveUser,
  importDatabaseJson,
  isPremiumUser,
} from '../services/storage';
import type { MovaDatabase, PaywallReason, PlanTier } from '../types/mova';

interface ProfilePageProps {
  db: MovaDatabase;
  connectedProvider: AuthProviderId | null;
  emailVerified?: boolean;
  onUpdateUser: (updates: {
    name?: string;
    email?: string;
    avatar_url?: string | null;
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
  /** Resolves to an error message, or null when everything was deleted. */
  onDeleteAccountAndData: (password?: string) => Promise<string | null>;
}

export function ProfilePage({
  db,
  connectedProvider,
  emailVerified = true,
  onUpdateUser,
  onSetPlan,
  onOpenPaywall,
  onImportDatabase,
  onOpenLegal,
  onLogout,
  onResetAll,
  onDeleteAccountAndData,
}: ProfilePageProps) {
  const { isDark, setTheme } = useTheme();
  const user = getActiveUser(db);
  const isPremium = isPremiumUser(user);
  const pricing = getPremiumPricingSummary();
  const providerLabel = getProviderDisplayName(connectedProvider);
  const importInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [intention, setIntention] = useState(user.intention_phrase);
  const [focusYear, setFocusYear] = useState(String(user.focus_year));
  const [savedMsg, setSavedMsg] = useState('');
  const [avatarNotice, setAvatarNotice] = useState('');
  const [backupNotice, setBackupNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null,
  );
  const [dangerAction, setDangerAction] = useState<'reset' | 'delete' | null>(null);
  const [confirmStep, setConfirmStep] = useState<1 | 2>(1);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setIntention(user.intention_phrase);
    setFocusYear(String(user.focus_year));
  }, [user.name, user.email, user.intention_phrase, user.focus_year]);

  useEffect(() => {
    if (!dangerAction) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) {
        setDangerAction(null);
        setConfirmStep(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dangerAction, deleting]);

  const initial = (name.trim()[0] || user.name.trim()[0] || 'M').toUpperCase();

  const openDangerModal = (action: 'reset' | 'delete') => {
    setDangerAction(action);
    setConfirmStep(1);
  };

  const closeDangerModal = () => {
    if (deleting) return;
    setDeletePassword('');
    setDeleteError('');
    setDangerAction(null);
    setConfirmStep(1);
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    const error = await onDeleteAccountAndData(deletePassword);
    // On success this page is replaced by the login screen.
    setDeleting(false);
    if (error) setDeleteError(error);
  };

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarNotice('Escolha um arquivo de imagem (JPG, PNG ou WebP).');
      return;
    }
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 320);
      onUpdateUser({ avatar_url: dataUrl });
      setAvatarNotice('Foto de perfil atualizada.');
      window.setTimeout(() => setAvatarNotice(''), 3000);
    } catch {
      setAvatarNotice('Não foi possível carregar esta imagem. Tente outra foto.');
    } finally {
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = () => {
    onUpdateUser({ avatar_url: null });
    setAvatarNotice('Foto removida. Voltamos às suas iniciais.');
    window.setTimeout(() => setAvatarNotice(''), 3000);
  };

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
    downloadBackup(db);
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

      {/* Appearance & Account Connection Card */}
      <section aria-labelledby="appearance-heading" className="mova-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p
              id="appearance-heading"
              className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]"
            >
              APARÊNCIA
            </p>
            <h2 className="font-serif text-[26px] font-medium text-[#383331] leading-tight">
              Escolha o clima do seu espaço
            </h2>
            <p className="text-sm text-[#80636A] leading-relaxed">
              Alterne entre o modo claro em linho e o modo noturno acolhedor. As cores do seu Vision Board continuam fiéis ao papel.
            </p>
          </div>

          <div
            role="group"
            aria-label="Tema de aparência"
            className="inline-flex items-center p-1 rounded-[12px] bg-[#F5EFE9] border border-[#ECE2DD] shrink-0 self-start sm:self-center"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={!isDark}
              className={`min-h-[40px] px-4 rounded-[9px] text-sm inline-flex items-center gap-2 transition-colors cursor-pointer ${
                !isDark
                  ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                  : 'text-[#80636A] hover:text-[#383331]'
              }`}
            >
              <Sun className="w-4 h-4 text-[#B98283]" strokeWidth={1.75} aria-hidden="true" />
              <span>Claro</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={isDark}
              className={`min-h-[40px] px-4 rounded-[9px] text-sm inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isDark
                  ? 'bg-[#B98283] text-[#FFFFFF] font-medium shadow-xs'
                  : 'text-[#80636A] hover:text-[#383331]'
              }`}
            >
              <Moon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Noturno</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[#ECE2DD] flex flex-wrap items-center justify-between gap-2 text-xs text-[#80636A]">
          <span>
            Acesso atual:{' '}
            <strong className="font-medium text-[#383331]">
              {connectedProvider ? `Conectada via ${providerLabel}` : 'Modo local (sem login)'}
            </strong>
          </span>
          {connectedProvider === 'password' && !emailVerified && (
            <span className="text-[#965F61]">
              Confirme seu e-mail para sincronizar sua aparência entre aparelhos.
            </span>
          )}
        </div>
      </section>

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
          <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-[#ECE2DD]">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <div className="relative shrink-0">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.name || 'Foto de perfil'}
                  className="w-16 h-16 rounded-full object-cover border border-[#E5D8D3]"
                />
              ) : (
                <span className="w-16 h-16 rounded-full bg-[#E8D5D0] text-[#383331] font-serif text-2xl font-semibold flex items-center justify-center border border-[#E5D8D3]">
                  {initial}
                </span>
              )}
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label={user.avatar_url ? 'Trocar foto de perfil' : 'Enviar foto de perfil'}
                title={user.avatar_url ? 'Trocar foto' : 'Enviar foto'}
                className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#FFFFFF] border border-[#E5D8D3] shadow-sm flex items-center justify-center text-[#80636A] hover:text-[#B98283] cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="font-serif text-[26px] font-medium text-[#383331] leading-tight truncate">
                {user.name || 'Seu espaço'}
              </h2>
              <p className="text-xs text-[#80636A]">
                {user.email || 'Perfil local no dispositivo'} · Ciclo {user.focus_year}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="font-medium text-[#965F61] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                >
                  {user.avatar_url ? 'Trocar foto' : 'Adicionar foto'}
                </button>
                {user.avatar_url && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="text-[#80636A] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                  >
                    Remover foto
                  </button>
                )}
              </div>
              {avatarNotice && (
                <p role="status" className="text-xs text-[#965F61] animate-mova-in">
                  {avatarNotice}
                </p>
              )}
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
          </div>
        </section>
      </div>

      {/* Legal Documents */}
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
      </section>

      {/* Calm Account & Local Data Management Section */}
      <section
        aria-labelledby="data-reset-heading"
        className="mt-6 rounded-[18px] bg-[#FAF6F2] border border-[#E5D8D3] p-6 sm:p-8 space-y-5"
      >
        <div className="space-y-1">
          <p
            id="data-reset-heading"
            className="text-[11px] font-semibold tracking-[0.18em] text-[#80636A]"
          >
            GERENCIAR DADOS
          </p>
          <h2 className="font-serif text-[24px] font-medium text-[#383331] leading-tight">
            Recomeçar ou limpar este dispositivo
          </h2>
          <p className="text-sm text-[#80636A] leading-relaxed">
            Se precisar reorganizar seu espaço do zero, recomendamos baixar uma cópia JSON antes de continuar.
          </p>
        </div>

        <div className="divide-y divide-[#ECE2DD] pt-1">
          <div className="py-4 first:pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5 max-w-xl">
              <p className="text-sm font-medium text-[#383331]">Restaurar exemplos iniciais</p>
              <p className="text-xs text-[#80636A] leading-relaxed">
                Substitui os registros atuais pelos exemplos originais do MOVA neste dispositivo.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openDangerModal('reset')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#F2E8E4] text-[#383331] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#80636A]" strokeWidth={1.7} aria-hidden="true" />
              <span>Restaurar exemplos</span>
            </button>
          </div>

          <div className="py-4 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5 max-w-xl">
              <p className="text-sm font-medium text-[#383331]">
                Excluir minha conta e todos os dados
              </p>
              <p className="text-xs text-[#80636A] leading-relaxed">
                Remove sua conta de login, seu perfil na nuvem e tudo o que está salvo neste aparelho: quadros, fotos, metas, diário e preferências.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openDangerModal('delete')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-[12px] border border-[#B98283]/45 bg-[#FFFFFF] hover:bg-[#FBF3F3] text-[#965F61] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
              <span>Excluir tudo</span>
            </button>
          </div>
        </div>
      </section>

      {/* Calm Double Confirmation Modal (2 Steps) */}
      {dangerAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="danger-modal-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#383331]/40 backdrop-blur-xs p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDangerModal();
          }}
        >
          <div className="bg-[#FFFFFF] w-full sm:max-w-md rounded-t-[24px] sm:rounded-[20px] p-6 sm:p-7 space-y-5 shadow-xl animate-mova-in">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#80636A]">
                  Passo {confirmStep} de 2
                </p>
                <h2
                  id="danger-modal-title"
                  className="font-serif text-[25px] font-medium leading-tight text-[#383331]"
                >
                  {dangerAction === 'reset'
                    ? confirmStep === 1
                      ? 'Restaurar exemplos iniciais?'
                      : 'Confirmar restauração?'
                    : confirmStep === 1
                      ? 'Excluir conta e dados?'
                      : 'Confirmar exclusão?'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDangerModal}
                aria-label="Fechar confirmação"
                className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#80636A] hover:bg-[#F5EFE9] shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {confirmStep === 1 ? (
              <>
                <p className="text-sm text-[#80636A] leading-relaxed">
                  {dangerAction === 'reset'
                    ? 'Seus quadros, metas, etapas e registros atuais serão substituídos pelos exemplos iniciais do MOVA neste dispositivo.'
                    : 'Sua conta de login, seu perfil na nuvem e todos os quadros, fotos, metas, revisões, páginas do diário e preferências deste dispositivo serão removidos.'}
                </p>
                <div className="p-3.5 rounded-[12px] bg-[#FAF6F2] border border-[#ECE2DD] space-y-2.5">
                  <p className="text-xs text-[#80636A] leading-relaxed">
                    Quer guardar seus registros antes? Baixe uma cópia JSON agora.
                  </p>
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#965F61] underline underline-offset-4 hover:text-[#383331] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Exportar cópia JSON antes</span>
                  </button>
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={closeDangerModal}
                    className="min-h-[44px] px-5 rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-sm font-medium text-[#383331] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmStep(2)}
                    className="min-h-[44px] px-5 rounded-[12px] border border-[#B98283]/50 bg-[#F2E8E4] hover:bg-[#E8D5D0] text-sm font-medium text-[#383331] cursor-pointer"
                  >
                    Continuar
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[#80636A] leading-relaxed p-3.5 rounded-[12px] bg-[#FAF6F2] border border-[#ECE2DD]">
                  {dangerAction === 'reset'
                    ? 'Ao confirmar, seus registros locais serão substituídos pelos exemplos iniciais e não será possível desfazer.'
                    : 'Ao confirmar, sua conta e tudo o que está salvo neste dispositivo serão removidos. Não será possível desfazer.'}
                </p>

                {dangerAction === 'delete' && connectedProvider === 'password' && (
                  <div className="space-y-1.5">
                    <label htmlFor="delete-password" className="text-xs font-medium text-[#80636A]">
                      Digite sua senha para confirmar
                    </label>
                    <input
                      id="delete-password"
                      type="password"
                      autoComplete="current-password"
                      value={deletePassword}
                      onChange={(e) => {
                        setDeletePassword(e.target.value);
                        setDeleteError('');
                      }}
                      className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                    />
                  </div>
                )}

                {deleteError && (
                  <p
                    role="alert"
                    className="text-xs leading-relaxed p-3 rounded-[10px] bg-[#FBF3F3] border border-[#965F61]/35 text-[#965F61]"
                  >
                    {deleteError}
                  </p>
                )}

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => setConfirmStep(1)}
                    className="min-h-[44px] px-5 rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-sm font-medium text-[#383331] cursor-pointer"
                  >
                    Voltar
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => {
                      if (dangerAction === 'reset') {
                        closeDangerModal();
                        onResetAll();
                      } else {
                        void handleDelete();
                      }
                    }}
                    className="min-h-[44px] px-5 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-sm font-medium text-[#FFFFFF] cursor-pointer"
                  >
                    {dangerAction === 'reset'
                      ? 'Sim, restaurar'
                      : deleting
                        ? 'Excluindo...'
                        : 'Sim, excluir tudo'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
