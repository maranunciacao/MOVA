import { isAndroidApp } from '../lib/native';
import { useState, type FormEvent } from 'react';
import { ArrowLeft, Loader2, Mail, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { SafeImage } from '../components/SafeImage';
import { useTheme } from '../contexts/ThemeContext';
import {
  getFriendlyAuthError,
  resetPassword,
  signInWithApple,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../lib/firebase';

type AuthStep = 'welcome' | 'email_login' | 'email_signup' | 'forgot';
type LoadingProvider = 'google' | 'apple' | 'email' | 'reset' | null;

interface AuthPageProps {
  defaultEmail?: string;
  onFirebaseAuthSuccess: (user: FirebaseUser, extra?: { name?: string }) => void;
  onContinueLocal: () => void;
  onOpenLegal: (page: 'privacidade' | 'termos') => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-[18px] h-[18px] shrink-0 fill-current"
      aria-hidden="true"
    >
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

export function AuthPage({
  defaultEmail = '',
  onFirebaseAuthSuccess,
  onContinueLocal,
  onOpenLegal,
}: AuthPageProps) {
  const { isDark, toggleTheme } = useTheme();
  const [step, setStep] = useState<AuthStep>('welcome');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState<LoadingProvider>(null);

  const isBusy = loading !== null;

  const clearFeedback = () => {
    setErrorMsg('');
    setInfoMsg('');
  };

  const handleGoogleLogin = async () => {
    clearFeedback();
    setLoading('google');
    try {
      const user = await signInWithGoogle();
      onFirebaseAuthSuccess(user);
    } catch (error) {
      setErrorMsg(getFriendlyAuthError(error));
    } finally {
      setLoading(null);
    }
  };

  const handleAppleLogin = async () => {
    clearFeedback();
    setLoading('apple');
    try {
      const user = await signInWithApple();
      onFirebaseAuthSuccess(user);
    } catch (error) {
      setErrorMsg(getFriendlyAuthError(error));
    } finally {
      setLoading(null);
    }
  };

  const handleEmailLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    clearFeedback();
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Informe um e-mail válido.');
      return;
    }
    if (!password) {
      setErrorMsg('Digite sua senha para entrar.');
      return;
    }
    setLoading('email');
    try {
      const user = await signInWithEmail(email, password);
      onFirebaseAuthSuccess(user);
    } catch (error) {
      setErrorMsg(getFriendlyAuthError(error));
    } finally {
      setLoading(null);
    }
  };

  const handleEmailSignUpSubmit = async (event: FormEvent) => {
    event.preventDefault();
    clearFeedback();
    if (!name.trim()) {
      setErrorMsg('Como você gostaria de ser chamada?');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Informe um endereço de e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Escolha uma senha com pelo menos 6 caracteres.');
      return;
    }
    setLoading('email');
    try {
      const user = await signUpWithEmail(name, email, password);
      onFirebaseAuthSuccess(user, { name: name.trim() });
    } catch (error) {
      setErrorMsg(getFriendlyAuthError(error));
    } finally {
      setLoading(null);
    }
  };

  const handleResetPasswordSubmit = async (event: FormEvent) => {
    event.preventDefault();
    clearFeedback();
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Informe o e-mail da sua conta para enviarmos o link.');
      return;
    }
    setLoading('reset');
    try {
      await resetPassword(email);
      setInfoMsg(
        'Enviamos um link de redefinição para o seu e-mail. Confira sua caixa de entrada e o spam.',
      );
    } catch (error) {
      setErrorMsg(getFriendlyAuthError(error));
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F5EFE9] text-[#383331] pt-safe grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left Column: Welcome & Account Access */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14 max-w-xl w-full mx-auto">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-serif text-[28px] font-semibold tracking-[0.16em] text-[#383331]">
              MOVA
            </span>
            {step !== 'welcome' && (
              <button
                type="button"
                onClick={() => {
                  setStep('welcome');
                  clearFeedback();
                }}
                className="inline-flex items-center gap-1.5 text-sm text-[#80636A] hover:text-[#383331] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Voltar</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo noturno'}
            title={isDark ? 'Modo claro' : 'Modo noturno'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-[#80636A] hover:text-[#383331] transition-colors shrink-0 cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>
        </header>

        <main className="py-10 animate-mova-in">
          {step === 'welcome' && (
            <div className="space-y-8">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
                  BOAS-VINDAS ♡
                </p>
                <h1 className="font-serif text-[42px] sm:text-[52px] font-medium leading-[1.05] text-[#383331]">
                  Um espaço calmo para sonhar com intenção.
                </h1>
                <p className="text-[16px] text-[#80636A] leading-relaxed max-w-md">
                  Organize seu Vision Board, suas metas em etapas reais e seu diário pessoal em um só lugar — no seu tempo.
                </p>
              </div>

              <div className="space-y-3 max-w-sm">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleGoogleLogin()}
                  className="w-full min-h-[48px] px-5 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] hover:bg-[#FAF6F2] text-[#383331] text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {loading === 'google' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#B98283]" aria-hidden="true" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>Continuar com Google</span>
                </button>

                {!isAndroidApp && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleAppleLogin()}
                    className="w-full min-h-[48px] px-5 rounded-[12px] bg-[#383331] hover:opacity-92 text-[#FFFFFF] text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-opacity disabled:opacity-60 cursor-pointer"
                  >
                    {loading === 'apple' ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <AppleIcon />
                    )}
                    <span>Continuar com Apple</span>
                  </button>
                )}

                <div className="flex items-center gap-3 py-1" aria-hidden="true">
                  <span className="h-px flex-1 bg-[#E5D8D3]" />
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#80636A]">
                    ou
                  </span>
                  <span className="h-px flex-1 bg-[#E5D8D3]" />
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    clearFeedback();
                    setStep('email_login');
                  }}
                  className="w-full min-h-[48px] px-5 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Mail className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                  <span>Continuar com e-mail e senha</span>
                </button>

                {errorMsg && (
                  <p
                    role="alert"
                    className="text-xs leading-relaxed p-3 rounded-[10px] bg-[#FBF3F3] border border-[#965F61]/35 text-[#965F61]"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={onContinueLocal}
                  className="w-full min-h-[44px] text-sm text-[#80636A] hover:text-[#B98283] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Começar sem cadastro (modo local)
                </button>
              </div>
            </div>
          )}

          {(step === 'email_login' || step === 'email_signup') && (
            <form
              onSubmit={(event) =>
                void (step === 'email_login'
                  ? handleEmailLoginSubmit(event)
                  : handleEmailSignUpSubmit(event))
              }
              className="mova-card p-6 sm:p-8 space-y-5"
            >
              <div className="space-y-2">
                <div
                  role="tablist"
                  aria-label="Acesso por e-mail"
                  className="inline-flex items-center p-1 rounded-[12px] bg-[#F5EFE9] border border-[#ECE2DD] w-full"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={step === 'email_login'}
                    onClick={() => {
                      setStep('email_login');
                      clearFeedback();
                    }}
                    className={`flex-1 min-h-[36px] rounded-[9px] text-xs font-medium transition-colors cursor-pointer ${
                      step === 'email_login'
                        ? 'bg-[#FFFFFF] text-[#383331] shadow-xs'
                        : 'text-[#80636A] hover:text-[#383331]'
                    }`}
                  >
                    Entrar
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={step === 'email_signup'}
                    onClick={() => {
                      setStep('email_signup');
                      clearFeedback();
                    }}
                    className={`flex-1 min-h-[36px] rounded-[9px] text-xs font-medium transition-colors cursor-pointer ${
                      step === 'email_signup'
                        ? 'bg-[#FFFFFF] text-[#383331] shadow-xs'
                        : 'text-[#80636A] hover:text-[#383331]'
                    }`}
                  >
                    Criar conta
                  </button>
                </div>

                <h1 className="font-serif text-[30px] font-medium text-[#383331] leading-tight pt-1">
                  {step === 'email_login'
                    ? 'Que bom ver você de volta'
                    : 'Crie sua conta no MOVA'}
                </h1>
                <p className="text-xs text-[#80636A] leading-relaxed">
                  {step === 'email_login'
                    ? 'Use seu e-mail e senha para entrar. Seus quadros e fotos continuam protegidos no seu dispositivo.'
                    : 'Enviaremos um e-mail de confirmação para proteger suas preferências sincronizadas.'}
                </p>
              </div>

              <div className="space-y-3.5">
                {step === 'email_signup' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-name" className="text-xs font-medium text-[#80636A]">
                      Seu nome ou apelido
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearFeedback();
                      }}
                      placeholder="Ex.: Ana Clara"
                      className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="text-xs font-medium text-[#80636A]">
                    E-mail
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFeedback();
                    }}
                    placeholder="voce@exemplo.com"
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="auth-password" className="text-xs font-medium text-[#80636A]">
                      Senha
                    </label>
                    {step === 'email_login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setStep('forgot');
                          clearFeedback();
                        }}
                        className="text-xs text-[#965F61] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                      >
                        Esqueci minha senha
                      </button>
                    )}
                  </div>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={step === 'email_login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFeedback();
                    }}
                    placeholder={
                      step === 'email_signup' ? 'Mínimo de 6 caracteres' : 'Digite sua senha'
                    }
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  />
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs leading-relaxed p-3 rounded-[10px] bg-[#FBF3F3] border border-[#965F61]/35 text-[#965F61]"
                >
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="w-full min-h-[46px] rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading === 'email' && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{step === 'email_login' ? 'Entrar' : 'Criar minha conta'}</span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={onContinueLocal}
                className="w-full min-h-[42px] rounded-[12px] bg-[#FAF6F2] border border-[#E5D8D3] text-[#383331] text-xs font-medium hover:bg-[#F2E8E4] transition-colors cursor-pointer"
              >
                Começar sem cadastro (modo local)
              </button>
            </form>
          )}

          {step === 'forgot' && (
            <form
              onSubmit={(event) => void handleResetPasswordSubmit(event)}
              className="mova-card p-6 sm:p-8 space-y-5"
            >
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
                  RECUPERAÇÃO
                </p>
                <h1 className="font-serif text-[30px] font-medium text-[#383331] leading-tight">
                  Redefinir sua senha
                </h1>
                <p className="text-xs text-[#80636A] leading-relaxed">
                  Informe seu e-mail cadastrado e enviaremos um link seguro para você escolher uma nova senha.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="forgot-email" className="text-xs font-medium text-[#80636A]">
                  E-mail
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFeedback();
                  }}
                  placeholder="voce@exemplo.com"
                  className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs leading-relaxed p-3 rounded-[10px] bg-[#FBF3F3] border border-[#965F61]/35 text-[#965F61]"
                >
                  {errorMsg}
                </p>
              )}

              {infoMsg && (
                <p
                  role="status"
                  className="text-xs leading-relaxed p-3 rounded-[10px] bg-[#FAF6F2] border border-[#B98283]/45 text-[#383331]"
                >
                  {infoMsg}
                </p>
              )}

              <div className="space-y-2.5">
                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full min-h-[46px] rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {loading === 'reset' && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>Enviar link de redefinição</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('email_login');
                    clearFeedback();
                  }}
                  className="w-full min-h-[42px] text-xs text-[#80636A] hover:text-[#383331] underline underline-offset-4 cursor-pointer"
                >
                  Voltar para entrar
                </button>
              </div>
            </form>
          )}
        </main>

        <footer className="space-y-2.5 text-[11px] text-[#80636A] leading-relaxed">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#B98283] mt-0.5" aria-hidden="true" />
            <span>
              Privacidade em primeiro lugar (LGPD): seus quadros, fotos e diário ficam salvos no seu dispositivo. O login opcional protege apenas sua conta e preferência de aparência via Firebase Authentication.
            </span>
          </div>
          <nav
            aria-label="Documentos legais"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-6"
          >
            <a
              href="#/privacidade"
              onClick={(e) => {
                e.preventDefault();
                onOpenLegal('privacidade');
              }}
              className="text-[#80636A] hover:text-[#383331] underline underline-offset-4"
            >
              Política de Privacidade
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#/termos"
              onClick={(e) => {
                e.preventDefault();
                onOpenLegal('termos');
              }}
              className="text-[#80636A] hover:text-[#383331] underline underline-offset-4"
            >
              Termos de Uso
            </a>
          </nav>
        </footer>
      </div>

      {/* Right Column: Editorial Image */}
      <div className="hidden lg:block relative overflow-hidden bg-[#E8D5D0]">
        <SafeImage
          src="/src/assets/images/mova_auth_vision_board_1798463981044.jpg"
          alt="Vision board em painel de linho com fotos de viagens, varanda à beira-mar, café, flores, espaço de trabalho, folhas secas e alfinetes dourados"
          fallbackTitle="MOVA"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#383331]/45 via-transparent to-transparent"
        />
        <div className="absolute bottom-10 left-10 right-10 text-[#FFFFFF] space-y-1.5">
          <p className="font-serif italic text-[30px] leading-tight">
            “Um passo de cada vez. Uma vida com intenção.”
          </p>
          <p className="text-xs tracking-[0.14em] uppercase opacity-90">
            MOVA · Planejamento Pessoal
          </p>
        </div>
      </div>
    </div>
  );
}
