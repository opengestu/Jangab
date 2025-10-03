
// Get full day name based on abbreviation
export function getFullDayName(abbreviation: string): string {
  const dayMapping: Record<string, string> = {
    'Lun': 'Lundi',
    'Mar': 'Mardi',
    'Mer': 'Mercredi',
    'Jeu': 'Jeudi',
    'Ven': 'Vendredi',
    'Sam': 'Samedi',
    'Dim': 'Dimanche',
  };
  
  return dayMapping[abbreviation] || abbreviation;
}
