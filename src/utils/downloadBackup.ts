import { exportDatabaseJson, getActiveUser } from '../services/storage';
import type { MovaDatabase } from '../types/mova';

export function downloadBackup(db: MovaDatabase): void {
  const blob = new Blob([exportDatabaseJson(db)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mova-backup-${getActiveUser(db).focus_year}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
