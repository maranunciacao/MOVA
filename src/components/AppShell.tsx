import type { ReactNode } from 'react';
import {
  BookOpen,
  Home,
  LayoutGrid,
  Moon,
  Sun,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import type { RouteKey, User as MovaUser } from '../types/mova';

interface NavItem {
  key: RouteKey;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}

export const NAV_ITEMS: NavItem[] = [
  { key: 'inicio', label: 'Início', shortLabel: 'Início', icon: Home },
  { key: 'quadro', label: 'Vision Board', shortLabel: 'Vision Board', icon: LayoutGrid },
  { key: 'metas', label: 'Metas', shortLabel: 'Metas', icon: Target },
  { key: 'diario', label: 'Diário', shortLabel: 'Diário', icon: BookOpen },
  { key: 'evolucao', label: 'Evolução', shortLabel: 'Evolução', icon: TrendingUp },
];

interface AppShellProps {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  user: MovaUser;
  children: ReactNode;
}

function UserAvatarCircle({
  user,
  size = 'sm',
  isActive = false,
}: {
  user: MovaUser;
  size?: 'sm' | 'md';
  isActive?: boolean;
}) {
  const initial = (user.name?.trim()[0] || 'M').toUpperCase();
  const sizeClass = size === 'md' ? 'w-10 h-10 text-lg' : 'w-8 h-8 text-sm';

  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} rounded-full bg-[#E8D5D0] text-[#383331] font-serif font-semibold flex items-center justify-center shrink-0 overflow-hidden transition-all ${
        isActive
          ? 'ring-2 ring-[#B98283] ring-offset-2 ring-offset-[#F5EFE9]'
          : 'ring-1 ring-[#E5D8D3]'
      }`}
    >
      {user.avatar_url ? (
        <img
          src={user.avatar_url}
          alt={user.name || 'Foto de perfil'}
          className="w-full h-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
}

export function AppShell({ activeRoute, onNavigate, user, children }: AppShellProps) {
  const { isDark, toggleTheme } = useTheme();
  const activeItem =
    activeRoute === 'perfil'
      ? { label: 'Perfil' }
      : NAV_ITEMS.find((item) => item.key === activeRoute) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-dvh bg-[#F5EFE9] text-[#383331] flex flex-col lg:flex-row">
      {/* Desktop Sidebar Navigation */}
      <aside
        aria-label="Navegação principal"
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh bg-[#FFFFFF] border-r border-[#E5D8D3] px-5 py-8 justify-between"
      >
        <div>
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="font-serif text-[28px] font-semibold tracking-[0.16em] text-[#383331] hover:text-[#B98283] transition-colors whitespace-nowrap px-3 mb-10 block text-left cursor-pointer"
          >
            MOVA
          </button>

          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.key === activeRoute;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex items-center gap-3.5 h-11 px-3.5 rounded-[12px] text-[15px] transition-colors whitespace-nowrap w-full text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#F5EFE9] text-[#383331] font-medium'
                      : 'text-[#80636A] hover:bg-[#FAF6F2] hover:text-[#383331] font-normal'
                  }`}
                >
                  <Icon
                    className={`w-[19px] h-[19px] shrink-0 transition-colors ${
                      isActive ? 'text-[#B98283]' : 'text-[#80636A] group-hover:text-[#B98283]'
                    }`}
                    strokeWidth={isActive ? 2 : 1.7}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-[#B98283]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Mudar para modo claro' : 'Mudar para modo noturno'}
            className="group flex items-center gap-3.5 h-10 px-3.5 rounded-[12px] text-[14px] text-[#80636A] hover:bg-[#FAF6F2] hover:text-[#383331] transition-colors whitespace-nowrap w-full text-left cursor-pointer"
          >
            {isDark ? (
              <Sun
                className="w-[18px] h-[18px] shrink-0 text-[#B98283]"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            ) : (
              <Moon
                className="w-[18px] h-[18px] shrink-0 text-[#80636A] group-hover:text-[#B98283]"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            )}
            <span className="truncate">{isDark ? 'Modo claro' : 'Modo noturno'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('perfil')}
            aria-current={activeRoute === 'perfil' ? 'page' : undefined}
            className={`flex items-center gap-3 p-3 rounded-[14px] transition-colors text-left w-full cursor-pointer ${
              activeRoute === 'perfil' ? 'bg-[#F5EFE9]' : 'hover:bg-[#FAF6F2]'
            }`}
          >
            <UserAvatarCircle user={user} size="md" isActive={activeRoute === 'perfil'} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-[#383331] truncate">
                {user.name || 'Minha conta'}
              </span>
              <span className="block text-xs text-[#80636A] truncate">
                Perfil · Ciclo {user.focus_year}
              </span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Header with 1-tap Profile Avatar */}
      <header className="lg:hidden sticky top-0 z-30 h-header-safe pt-safe px-5 flex items-center justify-between bg-[#F5EFE9]/92 backdrop-blur-md border-b border-[#E5D8D3]/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="font-serif text-[22px] font-semibold tracking-[0.16em] text-[#383331] whitespace-nowrap shrink-0 cursor-pointer"
          >
            MOVA
          </button>
          <span aria-hidden="true" className="text-[#CFC2BC] text-xs">
            ·
          </span>
          <span className="text-xs font-medium text-[#80636A] whitespace-nowrap truncate">
            {activeItem.label}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo noturno'}
            title={isDark ? 'Modo claro' : 'Modo noturno'}
            className="flex items-center justify-center min-w-[40px] min-h-[40px] rounded-full text-[#80636A] hover:text-[#383331] hover:bg-[#E8D5D0]/45 transition-colors shrink-0 cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('perfil')}
            aria-label="Abrir perfil"
            aria-current={activeRoute === 'perfil' ? 'page' : undefined}
            className="flex items-center justify-center min-w-[40px] min-h-[40px] rounded-full hover:bg-[#E8D5D0]/45 transition-colors shrink-0 cursor-pointer"
          >
            <UserAvatarCircle user={user} size="sm" isActive={activeRoute === 'perfil'} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-12">
        <div className="w-full max-w-[1040px] mx-auto">{children}</div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (5 well-spaced tabs) */}
      <nav
        aria-label="Navegação inferior"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E5D8D3] pb-safe"
      >
        <div className="flex items-stretch justify-between h-16 px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.key === activeRoute;
            const isWide = item.key === 'quadro';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center min-h-[44px] h-full gap-1 transition-colors shrink-0 cursor-pointer ${
                  isWide ? 'flex-[1.3] px-1' : 'flex-1 px-0.5'
                } ${
                  isActive ? 'text-[#B98283]' : 'text-[#80636A] hover:text-[#383331]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 w-7 h-[2px] rounded-full bg-[#B98283]"
                  />
                )}
                <Icon
                  className="w-[20px] h-[20px] shrink-0"
                  strokeWidth={isActive ? 2.1 : 1.65}
                  aria-hidden="true"
                />
                <span
                  className={`text-[10.5px] leading-none whitespace-nowrap tracking-[-0.015em] ${
                    isActive ? 'font-semibold text-[#383331]' : 'font-medium text-[#80636A]'
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
