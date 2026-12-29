import { isNativeApp, shareNativeFile } from '../lib/native';
import { exportDatabaseJson, getActiveUser } from '../services/storage';
import type { MovaDatabase } from '../types/mova';

export function downloadBackup(db: MovaDatabase): void {
  const json = exportDatabaseJson(db);
  const filename = `mova-backup-${getActiveUser(db).focus_year}.json`;
  if (isNativeApp) {
    void shareNativeFile({ filename, content: json, title: 'Backup do MOVA' });
    return;
  }
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
