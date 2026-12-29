import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/** `true` dentro do app de iPhone/Android; `false` no navegador. */
export const isNativeApp = Capacitor.isNativePlatform();
export const isAndroidApp = Capacitor.getPlatform() === 'android';

export type NativeShareResult = 'shared' | 'cancelled' | 'error';

/**
 * No app não existe "baixar arquivo": gravamos uma cópia temporária e abrimos
 * a folha de compartilhamento do sistema (Fotos, Arquivos, WhatsApp etc.).
 */
export async function shareNativeFile(params: {
  filename: string;
  /** Texto puro, ou data URL (`data:...;base64,...`) para conteúdo binário. */
  content: string;
  title?: string;
  text?: string;
}): Promise<NativeShareResult> {
  const { filename, content, title, text } = params;
  let uri: string;
  try {
    const isDataUrl = /^data:[^,]*;base64,/.test(content);
    const written = await Filesystem.writeFile({
      path: filename,
      directory: Directory.Cache,
      data: isDataUrl ? content.slice(content.indexOf(',') + 1) : content,
      ...(isDataUrl ? {} : { encoding: Encoding.UTF8 }),
    });
    uri = written.uri;
  } catch {
    return 'error';
  }

  try {
    await Share.share({ files: [uri], title, text });
    return 'shared';
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return /cancel/i.test(message) ? 'cancelled' : 'error';
  }
}

/** Mantém os ícones da barra de status legíveis no tema claro e no noturno. */
export function syncNativeSystemBars(isDark: boolean): void {
  if (!isNativeApp) return;
  void SystemBars.setStyle({
    style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
  }).catch(() => {});
}

/** Botão "voltar" do Android: volta uma tela e, na primeira, sai do app. */
export function registerNativeBackButton(): void {
  if (!isAndroidApp) return;
  void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back();
    } else {
      void CapacitorApp.exitApp();
    }
  });
}
