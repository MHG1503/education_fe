// General
export interface PagedResponse<T> {
  content: T[];
  totalPages: number;
  currentPage: number;
  totalElements: number;
}

// User & Auth
export type Role =
  | "STUDENT"
  | "TEACHER"
  | "ADMIN"
  | "USER"
  | "MANAGER";

export interface User {
  id: number;
  username: string;
  fullname?: string | null;
  email: string;
  role: Role;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  fullname: string | null;
  image: string | null;
  role: Role;
}

export interface LoginRequest {
  username?: string;
  password?: string;
}

export interface LoginResponse {
  id: number;
  token: string;
  refreshToken: string;
  expiresIn: number;
  username: string;
  role: Role;
}

export interface RegisterRequest {
  username?: string;
  email?: string;
  password?: string;
  fullName?: string;
}

export interface RegisterResponse {
  username: string;
  email: string;
  role: Role;
  studentCode?: string | null;
}

export interface TeacherRegisterRequest {
  username: string;
  fullName: string;
  phone?: string;
  email: string;
  password: string;
}

// Education Level
export interface EducationLevel {
  id: number;
  code: string;
  name: string;
  grades?: Grade[] | null;
}

export interface SaveEducationLevelRequest {
  id?: number | null;
  code: string;
  name: string;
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
  gradeName: string | null;
  educationLevelName: string | null;
  imageUrl?: string;
  subjects?: Subject[];
}

export interface SaveGradeRequest {
  id?: number | null;
  gradeName: string;
  educationLevelId: number;
  imageUrl?: string;
}

export interface AssignSubjectToGradeRequest {
  gradeId: number;
  subjectId: number;
}

export interface RemoveSubjectFromGradeRequest {
  gradeId: number;
  subjectId: number;
}

export interface SchoolClass {
  id: number;
  code: string;
  name: string;
  gradeId: number;
  gradeName: string;
  homeroomTeacherId: number;
  homeroomTeacherName: string;
  studentCount?: number;
}

export interface SaveSchoolClassRequest {
  id?: number | null;
  code: string;
  name: string;
  gradeId: number;
  teacherId?: number;
}

export interface Teacher {
  id: number;
  fullName: string;
  email: string;
  phone: string;
}

export interface SaveTeacherRequest {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
}

export interface Student {
  id: number;
  code: string;
  fullName: string;
  gender: string | null;
  dob: string | null;
  phone: string | null;
  parentPhone: string | null;
  classId: number | null;
  classCode: string | null;
  className: string | null;
  userId?: number | null;
}

export interface SaveStudentRequest {
  id?: number;
  classId: number;
  userId?: number;
  fullName: string;
  gender?: string;
  dob?: string;
  phone?: string;
  parentPhone?: string;
}

export interface TeachingAssignment {
  id: number;
  teacherId: number;
  teacherName: string;
  subjectId: number;
  subjectName: string;
  classId: number;
  classCode: string;
  className: string;
}

// Question & Option
export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE";

export interface Option {
  id?: number | null;
  content: string;
  isCorrect: boolean;
  explanation?: string;
  imageUrl?: string | null;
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
  imageUrl?: string | null;
  type: QuestionType;
  subjectId: number;
  subjectName: string;
  options: Option[];
  level?: string;
  mark?: number;
  createdBy?: string | null;
}

/** Một câu đọc được từ file ở bước xem trước; ảnh là data URI vì chưa được lưu. */
export interface ImportQuestionRow {
  index: number;
  row: number;
  content: string | null;
  imageUrl: string | null;
  mark: number;
  level: string;
  options: Option[];
  errors: string[];
  warnings: string[];
  duplicate: boolean;
}

export interface SaveQuestionRequest {
  id?: number | null;
  content: string;
  imageUrl?: string | null;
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
  subject: Subject;
  subjectName?: string;
  questions: Question[];
  time?: string;
  totalMarks?: number;
  isPublished?: boolean;
  publishedYear?: number;
  grade?: Omit<Grade, "subjects">;
  gradeName?: string;
  classId?: number | null;
  className?: string | null;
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
  classId?: number;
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

export interface SubmissionReceipt {
  submissionId: number;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  score: number | null;
  message: string;
}

export interface ExamSummary {
  id: number;
  title: string;
  description: string;
  time?: string;
  totalMarks?: number;
  durationMinutes: number;
  isPublished?: boolean;
  gradeName: string | null;
  subjectName: string;
  classId?: number | null;
  className?: string | null;
}

export interface ExamResult {
  id: number;
  user: User;
  studentCode?: string | null;
  exam: ExamSummary;
  score: number | null; // null khi bài đang chờ chấm
  startedAt: string | null;
  finishedAt: string | null;
  submissionStatus?: SubmissionReceipt["status"];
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
  startedAt: string | null;
  finishedAt: string | null;
  userAnswers: AnswerDetail[];
}
