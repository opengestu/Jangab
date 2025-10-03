
import { Subject } from "@/types/subject";

/**
 * Creates a mock subject with the given parameters
 */
export const createMockSubject = (
  id: string,
  name: string,
  priority: 'high' | 'medium' | 'low',
  progress: number,
  lastStudied: string
): Subject => {
  return {
    id,
    name,
    priority,
    progress,
    lastStudied
  };
};

/**
 * Generates a collection of mock subjects for testing and development
 */
export const generateMockSubjects = (): Subject[] => {
  return [
    createMockSubject(
      "1",
      "Mathématiques - Algèbre",
      "high",
      68,
      "2025-04-10"
    ),
    createMockSubject(
      "2",
      "Physique - Mécanique",
      "medium",
      42,
      "2025-04-08"
    ),
    createMockSubject(
      "3",
      "Histoire - Révolution française",
      "low",
      85,
      "2025-04-12"
    ),
    createMockSubject(
      "4",
      "Anglais - Grammaire",
      "medium",
      72,
      "2025-04-11"
    ),
    createMockSubject(
      "5",
      "Chimie - Réactions organiques",
      "high",
      35,
      "2025-04-09"
    ),
    createMockSubject(
      "6",
      "Informatique - Algorithmes",
      "high",
      60,
      "2025-04-07"
    ),
  ];
};

// Export the mock subjects for use in the application
export const mockSubjects: Subject[] = generateMockSubjects();
