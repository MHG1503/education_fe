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
  subjectCode?: string;
}

export interface SaveSubjectRequest {
  id?: number | null;
  subjectName: string;
}

// Question & Option
export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE";

export interface Option {
  id?: number | null;
  content: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface Question {
  id: number;
  content: string;
  type: QuestionType;
  subject: Subject;
  options: Option[];
}

export interface SaveQuestionRequest {
  id?: number | null;
  content: string;
  type: QuestionType;
  subjectId: number;
  options: Option[];
}

export interface ListQuestionsRequest {
  pageNum?: number;
  pageSize?: number;
  subjectId: number;
  keyword?: string;
}

// Exam
export interface Exam {
  id: number;
  title: string;
  description: string;
  duration: number; // in minutes
  subject: Subject;
  questions: Question[];
}

export interface SaveExamRequest {
  id?: number | null;
  title: string;
  description: string;
  duration: number;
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
export interface UserAnswer {
  questionId: number;
  selectedOptionIds: number[];
}

export interface SubmitExamRequest {
  examId: number;
  answers: UserAnswer[];
}

export interface ExamResult {
  id: number;
  user: User;
  exam: Exam;
  score: number;
  startTime: string;
  endTime: string;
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
  startTime: string;
  endTime: string;
  answers: AnswerDetail[];
}
