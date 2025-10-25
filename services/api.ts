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
// This ensures frontend components work correctly even if the API response omits the 'type' field or has null content.
const _enrichQuestion = (
  // Loosen the input type to acknowledge that API data might not be perfectly clean
  q: Omit<Question, "type" | "content" | "options"> & {
    content?: string | null;
    type?: Question["type"];
    options?: (Partial<Option> | null)[];
  }
): Question => {
  // Ensure options is a valid array, and each option's content is a safe string.
  const options = (q.options || [])
    .filter((opt): opt is Partial<Option> => opt != null)
    .map((opt) => ({
      id: opt.id ?? null,
      content: opt.content || "",
      isCorrect: opt.isCorrect ?? false,
      explanation: opt.explanation,
    }));

  // Determine type based on the number of correct answers.
  const correctOptionsCount = options.filter((opt) => opt.isCorrect).length;
  const type =
    q.type || (correctOptionsCount > 1 ? "MULTIPLE_CHOICE" : "SINGLE_CHOICE");

  // Reconstruct the question object, ensuring critical fields like 'content' are valid strings.
  return {
    ...q,
    content: q.content || "", // Coalesce null/undefined content to an empty string
    options,
    type,
  } as Question;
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
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const res = await axiosClient.get(
        `/user/my_exam_results?pageNum=${apiPageNum}&pageSize=${pageSize}`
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
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const res = await axiosClient.get(
        `/exam_result/list?pageNum=${apiPageNum}&pageSize=${pageSize}`
      );
      return res.data;
    },
    getListByUser: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<ExamResult>> => {
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const res = await axiosClient.get(
        `/exam_result/list_by_user?pageNum=${apiPageNum}&pageSize=${pageSize}`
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
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const res = await axiosClient.get(
        `/exams/list?pageNum=${apiPageNum}&pageSize=${pageSize}`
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
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const res = await axiosClient.get(
        `/exams/list_by_subject?subjectId=${subjectId}&pageNum=${apiPageNum}&pageSize=${pageSize}`
      );
      console.log(
        "Dữ liệu nhận được từ API GET /exams/list_by_subject:",
        res.data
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
      // Use DELETE with a request body to match the backend's @DeleteMapping.
      // The `data` property in the config object is the standard way to do this with axios.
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
      params: ListQuestionsRequest
    ): Promise<PagedResponse<Question>> => {
      const queryParams = new URLSearchParams();
      if (params.pageNum !== undefined)
        queryParams.append("pageNum", String(params.pageNum));
      if (params.pageSize !== undefined)
        queryParams.append("pageSize", String(params.pageSize));
      if (params.subjectId !== undefined)
        queryParams.append("subjectId", String(params.subjectId));
      if (params.keyword) queryParams.append("keyword", params.keyword);
      if (params.type) queryParams.append("type", params.type);
      if (params.level) queryParams.append("level", params.level);
      if (params.mark !== undefined)
        queryParams.append("mark", String(params.mark));

      const res = await axiosClient.get(
        `/questions/list?${queryParams.toString()}`
      );
      console.log(res.data);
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

    importFromFile: async (
      file: File,
      subjectName: string,
      action: string
    ): Promise<string> => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("subject", subjectName);
      formData.append("action", action);

      const res = await axiosClient.post("/questions/import-file", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data; // Backend returns a string message
    },
  },

  // Grades (Teachers)
  grades: {
    getList: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<Grade>> => {
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const res = await axiosClient.get(
        `/grades/list?pageNum=${apiPageNum}&pageSize=${pageSize}`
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
