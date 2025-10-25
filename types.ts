// General
export interface PagedResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      sorted: boolean;
      unsorted: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  last: boolean;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

// User & Auth
export type Role = "USER" | "ADMIN"; // Assuming student is USER, teacher is ADMIN

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  fullname: string | null;
  image: string | null;
  role: {
    name: string; // e.g., 'ADMIN', 'USER'
  };
}

export interface LoginRequest {
  username?: string;
  password?: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  role: Role;
}

export interface RegisterRequest {
  username?: string;
  email?: string;
  password?: string;
}

export interface RegisterResponse {
  message: string;
}

// Subject
export interface Subject {
  id: number;
  subjectName: string;
  imageUrl?: string;
}

export interface SaveSubjectRequest {
  id?: number | null;
  subjectName: string;
  imageUrl?: string;
}

// Grade
export interface Grade {
  id: number;
  /**
   * Note: This property stores the name of the grade (e.g., "Khối 6", "Khối 7"),
   * not the name of a subject. The naming is based on the backend entity.
   */
  subjectName: string;
  imageUrl?: string;
  subjects?: Subject[];
}

export interface SaveGradeRequest {
  id?: number | null;
  subjectName: string;
  imageUrl?: string;
}

export interface AssignSubjectToGradeRequest {
  gradeId: number;
  subjectId: number;
}

// Question & Option
export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE";

export interface Option {
  id?: number | null;
  content: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface SaveOptionRequest {
  id?: number | null;
  questionId: number;
  content: string;
  isCorrect: boolean;
}

export interface Question {
  id: number;
  content: string;
  imageUrl?: string;
  type: QuestionType;
  subjectId: number;
  subjectName: string;
  options: Option[];
  level?: string;
  mark?: number;
}

export interface SaveQuestionRequest {
  id?: number | null;
  content: string;
  imageUrl?: string;
  subjectId: number;
  options: Option[];
  level?: string;
  mark?: number;
}

export interface ListQuestionsRequest {
  pageNum?: number;
  pageSize?: number;
  subjectId: number;
  keyword?: string;
  type?: QuestionType;
  level?: string;
  mark?: number;
}

// Excel Import
export interface QuestionExcelDTO {
  question: string;
  mark: string;
  level: string;
  correctAnswer: string;
  answers: Record<string, string>;
}

export interface ImportQuestionsFromJsonRequest {
  subjectId: number;
  action: string;
  questions: QuestionExcelDTO[];
}

// Exam
export interface Exam {
  id: number;
  title: string;
  description: string;
  durationMinutes: number; // Renamed from 'duration'
  subjectId: number;
  subjectName: string;
  questions: Question[];
  time?: string;
  totalMarks?: number;
  isPublished?: boolean;
  publishedYear?: number;
  grade?: Grade;
}

export interface SaveExamRequest {
  id?: number | null;
  title: string;
  description: string;
  durationMinutes: number;
  subjectId: number;
  questionIds: number[];
  time?: string;
  totalMarks?: number;
  isPublished?: boolean;
  gradeId?: number;
}

export interface AssignQuestionsRequest {
  examId: number;
  questionIds: number[];
}

export interface RemoveQuestionsRequest {
  examId: number;
  questionIds: number[];
}

// Exam Result & Submission
export interface UserAnswerRequest {
  questionId: number;
  selectedOptionId: number | null;
}

export interface SubmitExamRequest {
  examId: number;
  answerRequests: UserAnswerRequest[];
  startedAt: string;
  finishedAt: string;
}

export interface ExamResult {
  id: number;
  user: User;
  exam: Exam;
  score: number;
  startedAt: string;
  finishedAt: string;
}

export interface AnswerDetail {
  questionId: number;
  selectedOptions: number[];
  correct: boolean;
}

export interface ExamResultDetail {
  id: number;
  user: User;
  exam: Exam;
  score: number;
  startedAt: string;
  finishedAt: string;
  answers: AnswerDetail[];
}
