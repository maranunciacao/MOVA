import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface FilterChipsRailProps {
  children: ReactNode;
  ariaLabel: string;
  /** Surface hex behind the horizontal fade masks (defaults to card white) */
  fadeColor?: string;
  className?: string;
}

/**
 * Horizontal scrollable rail for filter/category chips with subtle edge fades
 * and discreet desktop arrow hints so clipped items (like "Morar fora") remain discoverable.
 */
export function FilterChipsRail({
  children,
  ariaLabel,
  fadeColor = '#FFFFFF',
  className = '',
}: FilterChipsRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 2);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  };

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateScrollState())
        : null;
    ro?.observe(el);
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      ro?.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [children]);

  const scrollByAmount = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className={`relative min-w-0 ${className}`}>
      <div
        ref={scrollRef}
        role="group"
        aria-label={ariaLabel}
        className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 pr-6 scroll-smooth"
      >
        {children}
      </div>

      {/* Left fade + optional chevron */}
      {canLeft && (
        <>
          <div
            aria-hidden="true"
            style={{
              background: `linear-gradient(to right, ${fadeColor} 35%, transparent)`,
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-9"
          />
          <button
            type="button"
            onClick={() => scrollByAmount(-200)}
            aria-label="Ver categorias anteriores"
            className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 -mt-0.5 w-7 h-7 rounded-full bg-[#FFFFFF]/95 border border-[#E5D8D3] shadow-sm items-center justify-center text-[#80636A] hover:text-[#383331] cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </>
      )}

      {/* Right fade + optional chevron */}
      {canRight && (
        <>
          <div
            aria-hidden="true"
            style={{
              background: `linear-gradient(to left, ${fadeColor} 35%, transparent)`,
            }}
            className="pointer-events-none absolute inset-y-0 right-0 w-10"
          />
          <button
            type="button"
            onClick={() => scrollByAmount(200)}
            aria-label="Ver mais categorias"
            className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 -mt-0.5 w-7 h-7 rounded-full bg-[#FFFFFF]/95 border border-[#E5D8D3] shadow-sm items-center justify-center text-[#80636A] hover:text-[#383331] cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
