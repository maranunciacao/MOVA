import { useState, type FormEvent } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { EDITORIAL_ASSETS } from '../services/storage';

type AuthStep = 'welcome' | 'signup' | 'login';

interface AuthPageProps {
  defaultEmail?: string;
  onSignUp: (input: { name: string; email: string; focus_year?: number }) => void;
  onLogin: (email?: string) => void;
}

export function AuthPage({ defaultEmail = '', onSignUp, onLogin }: AuthPageProps) {
  const [step, setStep] = useState<AuthStep>('welcome');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [focusYear, setFocusYear] = useState('2027');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignUpSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Como você gostaria de ser chamada?');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Informe um e-mail válido para o modo demonstração.');
      return;
    }
    const parsedYear = Number(focusYear);
    onSignUp({
      name: name.trim(),
      email: email.trim(),
      focus_year: Number.isFinite(parsedYear) && parsedYear >= 2024 ? parsedYear : 2027,
    });
  };

  const handleLoginSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Informe seu e-mail para entrar ou use o acesso rápido de demonstração.');
      return;
    }
    onLogin(email.trim());
  };

  return (
    <div className="min-h-dvh bg-[#F5EFE9] text-[#383331] grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left Column: Auth Content */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14 max-w-xl w-full mx-auto">
        <header className="flex items-center justify-between">
          <span className="font-serif text-[28px] font-semibold tracking-[0.16em] text-[#383331]">
            MOVA
          </span>
          {step !== 'welcome' && (
            <button
              type="button"
              onClick={() => {
                setStep('welcome');
                setErrorMsg('');
              }}
              className="inline-flex items-center gap-1.5 text-sm text-[#80636A] hover:text-[#383331] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Voltar</span>
            </button>
          )}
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
                  onClick={() => {
                    setErrorMsg('');
                    setStep('signup');
                  }}
                  className="w-full min-h-[48px] px-6 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
                >
                  Criar minha conta gratuita
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setStep('login');
                  }}
                  className="w-full min-h-[48px] px-6 rounded-[12px] bg-[#FFFFFF] border border-[#E5D8D3] hover:bg-[#FAF6F2] text-[#383331] text-sm font-medium transition-colors cursor-pointer"
                >
                  Já tenho conta
                </button>
                <button
                  type="button"
                  onClick={() => onLogin()}
                  className="w-full min-h-[44px] text-sm text-[#80636A] hover:text-[#B98283] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Entrar direto no modo demonstração
                </button>
              </div>
            </div>
          )}

          {step === 'signup' && (
            <form onSubmit={handleSignUpSubmit} className="mova-card p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
                  CADASTRO DEMO LOCAL
                </p>
                <h1 className="font-serif text-[32px] font-medium text-[#383331] leading-tight">
                  Crie seu espaço no MOVA
                </h1>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="auth-name" className="text-xs font-medium text-[#80636A]">
                    Seu nome
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="Ex.: Ana Clara"
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="text-xs font-medium text-[#80636A]">
                    E-mail
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="voce@exemplo.com"
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="auth-pass" className="text-xs font-medium text-[#80636A]">
                      Senha (não armazenada)
                    </label>
                    <input
                      id="auth-pass"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Apenas simulação"
                      className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-year" className="text-xs font-medium text-[#80636A]">
                      Ano em foco
                    </label>
                    <input
                      id="auth-year"
                      type="number"
                      min={2024}
                      max={2035}
                      value={focusYear}
                      onChange={(e) => setFocusYear(e.target.value)}
                      className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331] tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && <p className="text-xs text-[#965F61] font-medium">{errorMsg}</p>}

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
              >
                Começar minha jornada
              </button>

              <p className="text-center text-xs text-[#80636A]">
                Já tem conta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setStep('login');
                    setErrorMsg('');
                  }}
                  className="text-[#383331] underline underline-offset-4 cursor-pointer"
                >
                  Entrar
                </button>
              </p>
            </form>
          )}

          {step === 'login' && (
            <form onSubmit={handleLoginSubmit} className="mova-card p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
                  LOGIN DEMO LOCAL
                </p>
                <h1 className="font-serif text-[32px] font-medium text-[#383331] leading-tight">
                  Que bom ver você de volta
                </h1>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-email" className="text-xs font-medium text-[#80636A]">
                    E-mail
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="marcela@mova.demo"
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="login-pass" className="text-xs font-medium text-[#80636A]">
                    Senha (modo demo)
                  </label>
                  <input
                    id="login-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Qualquer valor para testar"
                    className="w-full min-h-[44px] rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] px-3.5 text-sm text-[#383331]"
                  />
                </div>
              </div>

              {errorMsg && <p className="text-xs text-[#965F61] font-medium">{errorMsg}</p>}

              <div className="space-y-2.5">
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => onLogin()}
                  className="w-full min-h-[42px] rounded-[12px] bg-[#FAF6F2] border border-[#E5D8D3] text-[#383331] text-xs font-medium hover:bg-[#F2E8E4] transition-colors cursor-pointer"
                >
                  Acesso rápido de demonstração
                </button>
              </div>
            </form>
          )}
        </main>

        <footer className="flex items-start gap-2 text-[11px] text-[#80636A] leading-relaxed">
          <ShieldCheck className="w-4 h-4 shrink-0 text-[#B98283] mt-0.5" aria-hidden="true" />
          <span>
            Protótipo em modo demonstração local (LGPD): seus dados e preferências permanecem apenas neste navegador e nenhuma senha real é armazenada.
          </span>
        </footer>
      </div>

      {/* Right Column: Editorial Image */}
      <div className="hidden lg:block relative overflow-hidden bg-[#E8D5D0]">
        <SafeImage
          src={EDITORIAL_ASSETS.visionBoardHero}
          alt="Caderno de linho aberto com flores secas e cartões inspiradores"
          fallbackTitle="MOVA"
          className="w-full h-full object-cover"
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
