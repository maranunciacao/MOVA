import type { ReactNode } from 'react';
import {
  BookOpen,
  Home,
  LayoutGrid,
  Target,
  TrendingUp,
  User,
} from 'lucide-react';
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
  { key: 'perfil', label: 'Perfil', shortLabel: 'Perfil', icon: User },
];

interface AppShellProps {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  user: MovaUser;
  children: ReactNode;
}

export function AppShell({ activeRoute, onNavigate, user, children }: AppShellProps) {
  const activeItem = NAV_ITEMS.find((item) => item.key === activeRoute) ?? NAV_ITEMS[0];
  const initial = (user.name?.trim()[0] || 'M').toUpperCase();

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
            className="font-serif text-[28px] font-semibold tracking-[0.16em] text-[#383331] hover:text-[#B98283] transition-colors whitespace-nowrap px-3 mb-10 block text-left"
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
                  className={`group flex items-center gap-3.5 h-11 px-3.5 rounded-[12px] text-[15px] transition-colors whitespace-nowrap w-full text-left ${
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

        <button
          type="button"
          onClick={() => onNavigate('perfil')}
          className="flex items-center gap-3 p-3 rounded-[14px] hover:bg-[#F5EFE9] transition-colors text-left w-full"
        >
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-full bg-[#E8D5D0] text-[#383331] font-serif text-lg font-semibold flex items-center justify-center shrink-0"
          >
            {initial}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-[#383331] truncate">
              {user.name || 'Minha conta'}
            </span>
            <span className="block text-xs text-[#80636A] truncate">
              Ciclo {user.focus_year}
            </span>
          </span>
        </button>
      </aside>

      {/* Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 h-12 px-6 flex items-center justify-between bg-[#F5EFE9]/92 backdrop-blur-md border-b border-[#E5D8D3]/70">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="font-serif text-[22px] font-semibold tracking-[0.16em] text-[#383331] whitespace-nowrap shrink-0"
        >
          MOVA
        </button>
        <span className="text-xs font-medium text-[#80636A] whitespace-nowrap shrink-0">
          {activeItem.label}
        </span>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-12">
        <div className="w-full max-w-[1040px] mx-auto">{children}</div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Navegação inferior"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E5D8D3] pb-safe"
      >
        <div className="flex items-stretch justify-between h-16 px-1">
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
                className={`relative flex flex-col items-center justify-center min-h-[44px] h-full gap-1 transition-colors shrink-0 ${
                  isWide ? 'flex-[1.55] px-1' : 'flex-1 px-0.5'
                } ${
                  isActive ? 'text-[#B98283]' : 'text-[#80636A] hover:text-[#383331]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 w-6 h-[2px] rounded-full bg-[#B98283]"
                  />
                )}
                <Icon
                  className="w-[19px] h-[19px] shrink-0"
                  strokeWidth={isActive ? 2.1 : 1.65}
                  aria-hidden="true"
                />
                <span
                  className={`text-[9.5px] sm:text-[10px] leading-none whitespace-nowrap tracking-[-0.02em] ${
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
