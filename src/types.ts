export interface TeacherInfo {
  firstName: string;
  lastName: string;
  institution: string;
  stage: string;       // الطور
  subject: string;     // المادة
  grade: string;       // المستوى
  section: string;     // المقطع
  resource: string;    // المورد
  competence: string;  // الكفاءة
}

export type DocumentType = 'fiche' | 'exam' | 'series' | 'summary';

export type StyleTheme = 
  | 'professional' // احترافي
  | 'creative'     // ابداعي
  | 'distinctive'  // مميز
  | 'fantastic'    // خرافي
  | 'natural'      // طبيعي
  | 'classic'      // كلاسكي
  | 'simple'       // بسيط
  | 'dynamic';     // دينامكي

export interface ExerciseConfig {
  id: string;
  competences: string;
}

export interface ExamConfig {
  numExercises: number;
  exercises: ExerciseConfig[];
  hasSituation: boolean;
}
