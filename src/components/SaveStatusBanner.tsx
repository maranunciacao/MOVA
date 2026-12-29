import { useSyncExternalStore } from 'react';
import { getSaveStatus, subscribeSaveStatus } from '../services/persistence';

export function SaveStatusBanner({ onExport }: { onExport: () => void }) {
  const status = useSyncExternalStore(subscribeSaveStatus, getSaveStatus);
  if (status === 'ok') return null;

  return (
    <div
      role="alert"
      className="fixed top-3 left-3 right-3 z-[70] mx-auto max-w-xl p-4 rounded-[14px] bg-[#FBF3F3] border border-[#965F61]/50 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <p className="text-sm text-[#383331] leading-relaxed">
        <strong className="font-medium">Sua última alteração não foi salva.</strong> O espaço deste
        aparelho pode estar cheio. Baixe uma cópia antes de fechar o MOVA.
      </p>
      <button
        type="button"
        onClick={onExport}
        className="min-h-[42px] px-4 rounded-[12px] bg-[#B98283] hover:bg-[#A56E6F] text-[#FFFFFF] text-sm font-medium whitespace-nowrap cursor-pointer"
      >
        Baixar cópia
      </button>
    </div>
  );
}
