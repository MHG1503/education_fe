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
} from "../types";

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
      return res.data;
    },

    getDetail: async (id: number): Promise<Question> => {
      const res = await axiosClient.get(`/questions/detail?id=${id}`);
      return res.data;
    },

    save: async (data: SaveQuestionRequest): Promise<Question> => {
      const res = await axiosClient.post("/questions/save", data);
      return res.data;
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
};

const apiService = {
  auth: api.auth,
  exams: api.exams,
  exam_results: api.exam_results,
  subjects: api.subjects,
  questions: api.questions,
};

export default apiService;
