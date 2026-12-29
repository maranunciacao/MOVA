import {createRoot} from 'react-dom/client';
import { ThemeProvider } from './contexts/ThemeContext';
import App from './App.tsx';
import { loadDatabase } from './services/storage';
import { registerNativeBackButton } from './lib/native';
import './fonts.css';
import './index.css';

registerNativeBackButton();

const root = createRoot(document.getElementById('root')!);

loadDatabase().then(
  (initialDb) =>
    root.render(
      <ThemeProvider>
        <App initialDb={initialDb} />
      </ThemeProvider>,
    ),
  () =>
    root.render(
      <div className="min-h-dvh bg-[#F5EFE9] text-[#383331] flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="max-w-sm">
          Não conseguimos abrir seus dados agora. Eles não foram apagados. Tente de novo.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-[44px] px-5 rounded-[12px] bg-[#B98283] text-[#FFFFFF] text-sm font-medium cursor-pointer"
        >
          Tentar de novo
        </button>
      </div>,
    ),
);
