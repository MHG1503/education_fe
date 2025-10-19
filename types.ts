export type Role = "student" | "teacher";
export type ApiRole = "USER" | "ADMIN";

export interface User {
  id: number;
  username: string;
  role: ApiRole;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterResponse {
  username: string;
  email: string;
  role: ApiRole;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface PagedResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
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
    sorted: boolean;
    unsorted: boolean;

    empty: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface Subject {
  id: number;
  name: string;
  code: string;
}

export interface Option {
  id?: number;
  questionId?: number;
  content: string;
  isCorrect: boolean;
}

export interface Question {
  id: number;
  content: string;
  subject: Subject;
  level: string; // e.g., 'EASY', 'MEDIUM', 'HARD'
  mark: number;
  options: Option[];
}

export interface SaveQuestionRequest {
  id?: number | null;
  content: string;
  subjectId: number;
  level: string;
  mark: number;
  options: Omit<Option, "questionId">[];
}

export interface Exam {
  id: number;
  title: string;
  description: string;
  duration: number;
  questions: Question[];
}

export interface UserAnswer {
  questionId: number;
  selectedOptions: number[];
}

export interface ExamResult {
  id: number;
  exam: Exam;
  user: User;
  score: number;
  startTime: string;
  endTime: string;
  answers: UserAnswer[];
}

export interface SubmitExamRequest {
  examId: number;
  answers: UserAnswer[];
}
