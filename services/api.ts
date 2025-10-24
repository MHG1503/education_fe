import { axiosClient } from "./axiosClient";
import type {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  RegisterResponse,
  Subject,
  SaveSubjectRequest,
  Question,
  SaveQuestionRequest,
  ListQuestionsRequest,
  PagedResponse,
  Exam,
  SubmitExamRequest,
  ExamResult,
  ExamResultDetail,
  SaveExamRequest,
  AssignQuestionsRequest,
  RemoveQuestionsRequest,
  Grade,
  SaveGradeRequest,
  AssignSubjectToGradeRequest,
  Option,
  SaveOptionRequest,
  UserProfile,
} from "../types";

// Helper function to enrich question data with a 'type' property
// This ensures frontend components work correctly even if the API response omits the 'type' field.
const _enrichQuestion = (
  q: Omit<Question, "type"> & { type?: Question["type"] }
): Question => {
  // If type is already present, respect it. Otherwise, calculate it.
  if (q.type) {
    return q as Question;
  }
  const correctOptionsCount = q.options.filter((opt) => opt.isCorrect).length;
  return {
    ...q,
    type: correctOptionsCount > 1 ? "MULTIPLE_CHOICE" : "SINGLE_CHOICE",
  };
};

const api = {
  // Auth
  auth: {
    login: async (data: LoginRequest): Promise<LoginResponse> => {
      const res = await axiosClient.post("/auth/login", data);
      console.log(res);
      // FIX: The actual response data is in res.data. Return res.data to match LoginResponse type.
      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
      }
      return res.data;
    },

    register: async (data: RegisterRequest): Promise<RegisterResponse> => {
      const res = await axiosClient.post("/auth/register", data);
      return res.data;
    },

    logout: () => localStorage.removeItem("token"),
  },

  // User Profile
  user: {
    getProfile: async (): Promise<UserProfile> => {
      const res = await axiosClient.get("/user/profile");
      return res.data;
    },
    getMyExamResults: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<ExamResult>> => {
      const res = await axiosClient.get(
        `/user/my_exam_results?pageNum=${pageNum}&pageSize=${pageSize}`
      );
      return res.data;
    },
  },

  // Exam Results
  exam_results: {
    getList: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<ExamResult>> => {
      const res = await axiosClient.get(
        `/exam_result/list?pageNum=${pageNum}&pageSize=${pageSize}`
      );
      return res.data;
    },
    getListByUser: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<ExamResult>> => {
      const res = await axiosClient.get(
        `/exam_result/list_by_user?pageNum=${pageNum}&pageSize=${pageSize}`
      );
      return res.data;
    },
    getDetail: async (id: number): Promise<ExamResultDetail> => {
      const res = await axiosClient.get(`/exam_result/detail?id=${id}`);
      return res.data;
    },
    submitExam: async (data: SubmitExamRequest): Promise<void> => {
      await axiosClient.post("/exam_result/submit_exam", data);
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/exam_result/delete?id=${id}`);
    },
  },

  // Exams (Students & Teachers)
  exams: {
    getList: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<Exam>> => {
      const res = await axiosClient.get(
        `/exams/list?pageNum=${pageNum}&pageSize=${pageSize}`
      );
      return res.data;
    },

    getDetail: async (id: number): Promise<Exam> => {
      const res = await axiosClient.get(`/exams/detail?id=${id}`);
      // Also enrich questions within the exam detail
      if (res.data && res.data.questions) {
        res.data.questions = res.data.questions.map(_enrichQuestion);
      }
      return res.data;
    },

    // FIX: Added the missing getListBySubject method to fetch exams for a specific subject.
    getListBySubject: async (
      subjectId: number,
      pageNum = 1,
      pageSize = 100
    ): Promise<PagedResponse<Exam>> => {
      const res = await axiosClient.get(
        `/exams/list_by_subject?subjectId=${subjectId}&pageNum=${pageNum}&pageSize=${pageSize}`
      );
      return res.data;
    },

    save: async (data: SaveExamRequest): Promise<Exam> => {
      const res = await axiosClient.post("/exams/save", data);
      return res.data;
    },

    assignQuestions: async (data: AssignQuestionsRequest): Promise<void> => {
      await axiosClient.post("/exams/assign-question", data);
    },

    removeQuestions: async (data: RemoveQuestionsRequest): Promise<void> => {
      await axiosClient.delete("/exams/remove-question", { data });
    },

    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/exams/delete?id=${id}`);
    },
  },

  // Subjects (Teachers)
  subjects: {
    getList: async (
      pageNum = 0,
      pageSize = 50
    ): Promise<PagedResponse<Subject>> => {
      const res = await axiosClient.get(
        `/subjects/list?pageNum=${pageNum}&pageSize=${pageSize}`
      );
      return res.data;
    },

    getDetail: async (id: number): Promise<Subject> => {
      const res = await axiosClient.get(`/subjects/detail?id=${id}`);
      return res.data;
    },

    save: async (data: SaveSubjectRequest): Promise<Subject> => {
      const res = await axiosClient.post("/subjects/save", data);
      return res.data;
    },

    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/subjects/delete?id=${id}`);
    },
  },

  // Questions (Teachers)
  questions: {
    getList: async (
      data: ListQuestionsRequest
    ): Promise<PagedResponse<Question>> => {
      const res = await axiosClient.post("/questions/list", data);
      // Enrich questions with type for UI consistency
      if (res.data && res.data.content) {
        res.data.content = res.data.content.map(_enrichQuestion);
      }
      return res.data;
    },

    getDetail: async (id: number): Promise<Question> => {
      const res = await axiosClient.get(`/questions/detail?id=${id}`);
      // Enrich the single question with type
      return _enrichQuestion(res.data);
    },

    save: async (data: SaveQuestionRequest): Promise<Question> => {
      const res = await axiosClient.post("/questions/save", data);
      // Enrich the saved question with type
      return _enrichQuestion(res.data);
    },

    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/questions/delete?id=${id}`);
    },

    importFile: async (formData: FormData): Promise<void> => {
      await axiosClient.post("/questions/import-file", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
  },

  // Grades (Teachers)
  grades: {
    getList: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<Grade>> => {
      const res = await axiosClient.get(
        `/grades/list?pageNum=${pageNum}&pageSize=${pageSize}`
      );
      return res.data;
    },
    getDetail: async (id: number): Promise<Grade> => {
      const res = await axiosClient.get(`/grades/detail?id=${id}`);
      return res.data;
    },
    save: async (data: SaveGradeRequest): Promise<Grade> => {
      const res = await axiosClient.post("/grades/save", data);
      return res.data;
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/grades/remove?id=${id}`);
    },
    assignSubject: async (data: AssignSubjectToGradeRequest): Promise<void> => {
      await axiosClient.post("/grades/assign-subject", data);
    },
  },

  // Options (Teachers)
  options: {
    save: async (data: SaveOptionRequest): Promise<Option> => {
      const res = await axiosClient.post("/options/save", data);
      return res.data;
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/options/remove?id=${id}`);
    },
  },
};

const apiService = {
  auth: api.auth,
  user: api.user,
  exams: api.exams,
  exam_results: api.exam_results,
  subjects: api.subjects,
  questions: api.questions,
  grades: api.grades,
  options: api.options,
};

export default apiService;
