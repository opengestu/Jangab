// Utility to normalize education_year values between UI and DB representations
// UI uses underscore codes (e.g., 'premiere_lprime'), DB uses hyphenated forms (e.g., 'premiere-l-prime')

const uiToDbMap: Record<string, string> = {
  // Lycée
  'seconde_s': 'seconde-s',
  'seconde_l': 'seconde-l',
  'premiere_s2': 'premiere-s2',
  'premiere_l2': 'premiere-l2',
  'premiere_lprime': 'premiere-l-prime',
  'terminale_s2': 'terminale-s2',
  'terminale_l2': 'terminale-l2',
  'terminale_lprime': 'terminale-l-prime',
  // Université
  'licence1': 'licence-1',
  'licence2': 'licence-2',
  'licence3': 'licence-3',
  'master1': 'master-1',
  'master2': 'master-2',
};

const dbToUiMap: Record<string, string> = Object.fromEntries(
  Object.entries(uiToDbMap).map(([ui, db]) => [db, ui])
);

export function toDbEducationYear(uiValue: string | null | undefined): string | null {
  if (!uiValue) return null;
  return uiToDbMap[uiValue] ?? uiValue;
}

export function fromDbEducationYear(dbValue: string | null | undefined): string {
  if (!dbValue) return '';
  return dbToUiMap[dbValue] ?? dbValue;
}
