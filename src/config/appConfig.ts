/**
 * Configuração central do MOVA.
 *
 * Para reativar os recursos de assinatura na V1.1, altere
 * ENABLE_PREMIUM_PAYWALL para `true`.
 */
export const ENABLE_PREMIUM_PAYWALL = false;

export const APP_META = {
  name: 'MOVA',
  version: '1.0',
  legalUpdatedAt: 'Dezembro de 2026',
  responsibleName: 'Marcela Anunciação de Souza',
  responsibleRole: 'desenvolvedora independente',
  supportEmail: 'contato.movaapp@gmail.com',
} as const;

/** Plans for the next year from October on, and for the current year before that. */
export function getDefaultFocusYear(today = new Date()): number {
  return today.getMonth() >= 9 ? today.getFullYear() + 1 : today.getFullYear();
}
