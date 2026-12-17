import { axiosClient } from "./axiosClient";
import { clearSession, saveSession } from "./session";
import type {
  LoginRequest,
  Role,
  RegisterRequest,
  LoginResponse,
  RegisterResponse,
  Subject,
  SaveSubjectRequest,
  Question,
  SaveQuestionRequest,
  ImportQuestionRow,
  ListQuestionsRequest,
  PagedResponse,
  Exam,
  SubmitExamRequest,
  SubmissionReceipt,
  ExamResult,
  ExamResultDetail,
  SaveExamRequest,
  AssignQuestionsRequest,
  RemoveQuestionsRequest,
  Grade,
  SaveGradeRequest,
  AssignSubjectToGradeRequest,
  RemoveSubjectFromGradeRequest,
  Option,
  SaveOptionRequest,
  UserProfile,
  Student,
  TeachingAssignment,
  EducationLevel,
  SaveEducationLevelRequest,
  SchoolClass,
  SaveSchoolClassRequest,
  Teacher,
  TeacherRegisterRequest,
  SaveStudentRequest,
  SaveTeacherRequest,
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
      imageUrl: opt.imageUrl ?? null,
    }))
    .sort((a, b) => (a.id ?? Number.MAX_SAFE_INTEGER) - (b.id ?? Number.MAX_SAFE_INTEGER));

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

// Backend trả questions dạng Set nên thứ tự đổi giữa các lần tải; sắp theo id để đề luôn ổn định.
const _enrichQuestions = (questions: Parameters<typeof _enrichQuestion>[0][]): Question[] =>
  questions.map(_enrichQuestion).sort((a, b) => a.id - b.id);

// API danh sách chỉ trả subjectName/gradeName, còn API chi tiết trả object subject/grade.
const _normalizeListedExam = (exam: Exam): Exam => ({
  ...exam,
  subject: exam.subject ?? { id: 0, subjectName: exam.subjectName || "" },
  grade: exam.grade ?? (exam.gradeName ? { id: 0, gradeName: exam.gradeName, educationLevelName: null } : undefined),
});

const MAX_PAGE_SIZE = 100;

// Backend giới hạn pageSize tối đa 100; gom đủ các trang để bộ lọc và thống kê không bị thiếu dữ liệu.
const _collectPages = async <T>(
  loadPage: (pageNum: number, pageSize: number) => Promise<PagedResponse<T>>,
  pageSize: number
): Promise<PagedResponse<T>> => {
  const first = await loadPage(0, Math.min(pageSize, MAX_PAGE_SIZE));
  const pageCount = Math.min(first.totalPages, Math.ceil(pageSize / MAX_PAGE_SIZE));
  if (pageCount <= 1) return first;
  const rest = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) => loadPage(index + 1, MAX_PAGE_SIZE))
  );
  return { ...first, content: [first, ...rest].flatMap((page) => page.content) };
};

const _getPage = async <T>(url: string, pageNum: number, pageSize: number): Promise<PagedResponse<T>> => {
  const load = async (page: number, size: number): Promise<PagedResponse<T>> =>
    (await axiosClient.get(`${url}${url.includes("?") ? "&" : "?"}pageNum=${page}&pageSize=${size}`)).data;
  return pageNum === 0 && pageSize > MAX_PAGE_SIZE ? _collectPages(load, pageSize) : load(pageNum, pageSize);
};

const api = {
  // Auth
  auth: {
    login: async (data: LoginRequest): Promise<LoginResponse> => {
      const res = await axiosClient.post("/auth/login", data);
      saveSession(res.data);
      return res.data;
    },

    register: async (data: RegisterRequest): Promise<RegisterResponse> => {
      const res = await axiosClient.post("/auth/student-register", data);
      return res.data;
    },

    registerTeacher: async (data: TeacherRegisterRequest): Promise<RegisterResponse> => {
      const res = await axiosClient.post("/auth/teacher-register", data);
      return res.data;
    },

    logout: clearSession,
  },

  // User Profile
  user: {
    getProfile: async (): Promise<UserProfile> => {
      const res = await axiosClient.get("/user/profile");
      return res.data;
    },
    changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
      await axiosClient.post("/user/change-password", { currentPassword, newPassword });
    },
    getMyExamResults: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<ExamResult>> => {
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      return _getPage<ExamResult>("/user/my_exam_results", apiPageNum, pageSize);
    },
    getMyExamResultDetail: async (
      examId: number
    ): Promise<ExamResultDetail> => {
      const res = await axiosClient.get(
        `/user/my_exam_result_detail?examId=${examId}`
      );
      if (res.data && res.data.exam && res.data.exam.questions) {
        res.data.exam.questions = _enrichQuestions(res.data.exam.questions);
      }
      return res.data;
    },
    getList: async (params: {
      pageNum?: number;
      pageSize?: number;
      id?: string | number;
      fullname?: string;
      username?: string;
      email?: string;
      keyword?: string;
      role?: Role;
    }): Promise<PagedResponse<UserProfile>> => {
      const queryParams = new URLSearchParams();
      const pageNum =
        params.pageNum !== undefined
          ? params.pageNum > 0
            ? params.pageNum - 1
            : 0
          : 0;
      if (params.id) queryParams.append("id", String(params.id));
      if (params.fullname) queryParams.append("fullname", params.fullname);
      if (params.username) queryParams.append("username", params.username);
      if (params.email) queryParams.append("email", params.email);
      if (params.keyword) queryParams.append("keyword", params.keyword);
      if (params.role) queryParams.append("role", params.role);

      const query = queryParams.toString();
      return _getPage<UserProfile>(query ? `/user/list?${query}` : "/user/list", pageNum, params.pageSize || 10);
    },
  },

  // Exam Results
  exam_results: {
    getList: async (
      pageNum = 1,
      pageSize = 10,
      userId?: number
    ): Promise<PagedResponse<ExamResult>> => {
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const url = userId ? `/exam_result/list_by_admin?userId=${userId}` : "/exam_result/list";
      return _getPage<ExamResult>(url, apiPageNum, pageSize);
    },
    getListByUser: async (
      userId: number,
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<ExamResult>> => {
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      return _getPage<ExamResult>(`/exam_result/list_by_admin?userId=${userId}`, apiPageNum, pageSize);
    },
    getDetailByAdmin: async (
      userId: number,
      examId: number
    ): Promise<ExamResultDetail> => {
      const res = await axiosClient.get(
        `/exam_result/detail_by_admin?userId=${userId}&examId=${examId}`
      );
      if (res.data && res.data.exam && res.data.exam.questions) {
        res.data.exam.questions = _enrichQuestions(res.data.exam.questions);
      }
      return res.data;
    },
    submitExam: async (data: SubmitExamRequest): Promise<SubmissionReceipt> => {
      const response = await axiosClient.post<SubmissionReceipt>("/user/submit_exam", data);
      return response.data;
    },

    getSubmissionStatus: async (submissionId: number): Promise<SubmissionReceipt> => {
      const response = await axiosClient.get<SubmissionReceipt>(`/user/submissions/${submissionId}`);
      return response.data;
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/exam_result/delete?id=${id}`);
    },
  },

  // Exams (Students & Teachers)
  exams: {
    getAvailable: async (params: {
      pageNum?: number;
      pageSize?: number;
      subjectId?: number;
      keyword?: string;
    }): Promise<PagedResponse<Exam>> => {
      const query = new URLSearchParams({
        pageNum: String(Math.max((params.pageNum || 1) - 1, 0)),
        pageSize: String(params.pageSize || 20),
      });
      if (params.subjectId) query.set("subjectId", String(params.subjectId));
      if (params.keyword?.trim()) query.set("keyword", params.keyword.trim());
      const res = await axiosClient.get(`/exams/available?${query.toString()}`);
      return res.data;
    },
    getList: async (
      pageNum = 1,
      pageSize = 10
    ): Promise<PagedResponse<Exam>> => {
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const page = await _getPage<Exam>("/exams/list", apiPageNum, pageSize);
      return { ...page, content: page.content.map(_normalizeListedExam) };
    },

    getDetail: async (id: number): Promise<Exam> => {
      const res = await axiosClient.get(`/exams/detail?id=${id}`);
      // Also enrich questions within the exam detail
      if (res.data && res.data.questions) {
        res.data.questions = _enrichQuestions(res.data.questions);
      }
      return res.data;
    },

    getAvailableDetail: async (id: number): Promise<Exam> => {
      const res = await axiosClient.get(`/exams/available/detail?id=${id}`);
      if (res.data?.questions) {
        res.data.questions = _enrichQuestions(res.data.questions);
      }
      return res.data;
    },

    getListBySubject: async (
      subjectId: number,
      pageNum = 1,
      pageSize = 100
    ): Promise<PagedResponse<Exam>> => {
      const apiPageNum = pageNum > 0 ? pageNum - 1 : 0;
      const res = await axiosClient.get(
        `/exams/list?subjectId=${subjectId}&pageNum=${apiPageNum}&pageSize=${pageSize}`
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
      await axiosClient.post("/exams/remove-question", data);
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

    uploadImage: async (file: File): Promise<string> => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await axiosClient.post("/questions/images", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data.url;
    },

    previewImport: async (file: File, subjectName: string): Promise<ImportQuestionRow[]> => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("subject", subjectName);
      const res = await axiosClient.post("/questions/import-preview", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },

    importFromFile: async (
      file: File,
      subjectName: string,
      action: string,
      rows: number[]
    ): Promise<{ saved: number; total: number }> => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("subject", subjectName);
      formData.append("action", action);
      formData.append("rows", rows.join(","));

      const res = await axiosClient.post("/questions/import-file", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      // Backend trả câu thông báo "… 8 / 10"
      const [, saved, total] = /(\d+)\s*\/\s*(\d+)/.exec(String(res.data)) ?? [];
      return { saved: Number(saved ?? 0), total: Number(total ?? rows.length) };
    },
    downloadTemplate: async (format: "word" | "excel"): Promise<void> => {
      const res = await axiosClient.get(`/questions/template/${format}`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = `LEARNOVA_Mau_Cau_Hoi.${format === "word" ? "docx" : "xlsx"}`; anchor.click();
      URL.revokeObjectURL(url);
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
      await axiosClient.delete(`/grades/delete?id=${id}`);
    },
    assignSubject: async (data: AssignSubjectToGradeRequest): Promise<void> => {
      await axiosClient.post("/grades/assign-subject", data);
    },
    removeSubject: async (
      data: RemoveSubjectFromGradeRequest
    ): Promise<void> => {
      await axiosClient.post("/grades/remove-subject", data);
    },
  },

  // Education Levels (Teachers)
  education_levels: {
    getList: async (): Promise<EducationLevel[]> => {
      const res = await axiosClient.get(`/education_level/list`);
      return res.data;
    },
    getDetail: async (id: number): Promise<EducationLevel> => {
      const res = await axiosClient.get(`/education_level/detail?id=${id}`);
      return res.data;
    },
    save: async (data: SaveEducationLevelRequest): Promise<EducationLevel> => {
      const res = await axiosClient.post("/education_level/save", data);
      return res.data;
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/education_level/delete?id=${id}`);
    },
  },

  school_classes: {
    getList: async (pageNum = 1, pageSize = 20): Promise<PagedResponse<SchoolClass>> => {
      return _getPage<SchoolClass>("/school_class/list", Math.max(pageNum - 1, 0), pageSize);
    },
    getDetail: async (id: number): Promise<SchoolClass> => {
      const res = await axiosClient.get(`/school_class/detail?id=${id}`);
      return res.data;
    },
    save: async (data: SaveSchoolClassRequest): Promise<SchoolClass> => {
      const res = await axiosClient.post("/school_class/save", data);
      return res.data;
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/school_class/delete?id=${id}`);
    },
  },

  teachers: {
    getList: async (pageNum = 1, pageSize = 100, keyword = ""): Promise<PagedResponse<Teacher>> => {
      const url = keyword.trim() ? `/teachers/list?keyword=${encodeURIComponent(keyword.trim())}` : "/teachers/list";
      return _getPage<Teacher>(url, Math.max(pageNum - 1, 0), pageSize);
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/teachers/delete?id=${id}`);
    },
    save: async (data: SaveTeacherRequest): Promise<Teacher> => {
      const res = await axiosClient.post("/teachers/save", data);
      return res.data;
    },
  },

  students: {
    getMe: async (): Promise<Student> => {
      const res = await axiosClient.get("/user/student-profile");
      return res.data;
    },
    lookupByCode: async (code: string): Promise<Student> => {
      const res = await axiosClient.get(`/students/lookup?code=${encodeURIComponent(code.trim())}`);
      return res.data;
    },
    getList: async (params: { classId?: number; keyword?: string; unassigned?: boolean; pageNum?: number; pageSize?: number } = {}): Promise<PagedResponse<Student>> => {
      const query = new URLSearchParams();
      if (params.classId != null) query.set("classId", String(params.classId));
      if (params.keyword?.trim()) query.set("keyword", params.keyword.trim());
      if (params.unassigned) query.set("unassigned", "true");
      const url = query.size ? `/students/list?${query.toString()}` : "/students/list";
      return _getPage<Student>(url, params.pageNum ?? 0, params.pageSize ?? 100);
    },
    assignManyToClass: async (classId: number, studentIds: number[]): Promise<void> => {
      await axiosClient.post("/students/assign-students-class", { classId, studentIds });
    },
    save: async (data: SaveStudentRequest): Promise<Student> => {
      const res = await axiosClient.post("/students/save", data);
      return res.data;
    },
    removeFromClass: async (classId: number, studentId: number): Promise<void> => {
      await axiosClient.post("/students/remove-student-from-class", { classId, studentId });
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/students/delete?id=${id}`);
    },
  },

  teaching_assignments: {
    getByClass: async (classId: number): Promise<TeachingAssignment[]> => {
      const res = await axiosClient.get(`/teaching-assignments/class?classId=${classId}`);
      return res.data;
    },
    getAll: async (): Promise<TeachingAssignment[]> => {
      const res = await axiosClient.get("/teaching-assignments/list");
      return res.data;
    },
    getMine: async (): Promise<TeachingAssignment[]> => {
      const res = await axiosClient.get("/teaching-assignments/mine");
      return res.data;
    },
    createMany: async (teacherId: number, subjectId: number, classIds: number[]): Promise<TeachingAssignment[]> => {
      const res = await axiosClient.post("/teaching-assignments/many", { teacherId, subjectId, classIds });
      return res.data;
    },
    create: async (teacherId: number, subjectId: number, classId: number): Promise<TeachingAssignment> => {
      const res = await axiosClient.post("/teaching-assignments/create", { teacherId, subjectId, classId });
      return res.data;
    },
    delete: async (teacherId: number, subjectId: number, classId: number): Promise<void> => {
      await axiosClient.delete(`/teaching-assignments/delete?teacherId=${teacherId}&subjectId=${subjectId}&classId=${classId}`);
    },
  },

  // Options (Teachers)
  options: {
    save: async (data: SaveOptionRequest): Promise<Option> => {
      const res = await axiosClient.post("/options/save", data);
      return res.data;
    },
    delete: async (id: number): Promise<void> => {
      await axiosClient.delete(`/options/delete?id=${id}`);
    },
  },
};

const apiService = {
  auth: api.auth,
  user: {
    ...api.user,
  },
  exams: api.exams,
  exam_results: {
    getList: api.exam_results.getList,
    getListByUser: api.exam_results.getListByUser,
    getDetailByAdmin: api.exam_results.getDetailByAdmin,
    submitExam: api.exam_results.submitExam,
    getSubmissionStatus: api.exam_results.getSubmissionStatus,
    delete: api.exam_results.delete,
  },
  subjects: api.subjects,
  questions: api.questions,
  grades: api.grades,
  education_levels: api.education_levels,
  school_classes: api.school_classes,
  teachers: api.teachers,
  students: api.students,
  teaching_assignments: api.teaching_assignments,
  options: api.options,
};

export default apiService;
