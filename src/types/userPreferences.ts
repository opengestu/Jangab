
export type StudyPreferences = {
  hoursPerDay: number;
  goalType: string;
  specificExam: string | null;
  examDate: string | null;
  studyWeekends: boolean;
  studyEvenings: boolean;
  studyMornings: boolean;
  notificationsEnabled: boolean;
};

export type UserPreferencesRow = {
  id: string;
  user_id: string;
  hours_per_day: number;
  goal_type: string;
  specific_exam: string | null;
  exam_date: string | null;
  study_weekends: boolean;
  study_evenings: boolean;
  study_mornings: boolean;
  notifications_enabled: boolean;
  created_at: string | null;
  updated_at: string | null;
};
