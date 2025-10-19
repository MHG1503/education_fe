import axios from "axios";
import type {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  RegisterResponse,
  Subject,
  Question,
  SaveQuestionRequest,
  PagedResponse,
  Exam,
  ExamResult,
  SubmitExamRequest,
} from "../types";

const BASE_URL = "http://localhost:7000/api";
const publicApiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const privateApiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

privateApiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const handleApiError = (error: unknown): never => {
  let errorMessage = "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.";

  if (axios.isAxiosError(error)) {
    if (error.response) {
      if (error.response.status === 401 || error.response.status === 403) {
        logout();
        window.location.href = "/login";
      }
      const responseData = error.response.data;
      if (
        typeof responseData === "object" &&
        responseData !== null &&
        "message" in responseData &&
        typeof (responseData as { message: unknown }).message === "string"
      ) {
        errorMessage = (responseData as { message: string }).message;
      } else {
        errorMessage =
          error.response.statusText || `Lỗi ${error.response.status}`;
      }
    } else if (error.request) {
      errorMessage =
        "Không nhận được phản hồi từ máy chủ. Vui lòng kiểm tra kết nối mạng.";
    } else {
      errorMessage = error.message;
    }
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  throw new Error(errorMessage);
};

// ===================================
// Authentication APIs
// ===================================

export const login = async (
  credentials: LoginRequest
): Promise<LoginResponse> => {
  try {
    const response = await publicApiClient.post<LoginResponse>(
      "/auth/login",
      credentials
    );
    if (response.data.token && response.data.user) {
      localStorage.setItem("authToken", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const register = async (
  details: RegisterRequest
): Promise<RegisterResponse> => {
  try {
    const response = await publicApiClient.post<RegisterResponse>(
      "/auth/register",
      details
    );
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const logout = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("user");
};

// ===================================
// Exam APIs (for Students)
// ===================================

export const getExams = async (
  pageNum = 1,
  pageSize = 10
): Promise<PagedResponse<Exam>> => {
  try {
    const response = await privateApiClient.get(
      `/exams/list?pageNum=${pageNum}&pageSize=${pageSize}`
    );
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getExamDetail = async (id: number): Promise<Exam> => {
  try {
    const response = await privateApiClient.get(`/exams/detail?id=${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getUserExamResults = async (
  pageNum = 1,
  pageSize = 10
): Promise<PagedResponse<ExamResult>> => {
  try {
    const response = await privateApiClient.get(
      `/exam_result/list_by_user?pageNum=${pageNum}&pageSize=${pageSize}`
    );
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const submitExam = async (
  submission: SubmitExamRequest
): Promise<ExamResult> => {
  try {
    // NOTE: The API spec does not have an endpoint for submitting exams.
    // Assuming a POST to `/api/exam_result/submit` based on common practice.
    const response = await privateApiClient.post<ExamResult>(
      "/exam_result/submit",
      submission
    );
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ===================================
// Subject APIs (for Teachers)
// ===================================

export const getSubjects = async (
  pageNum = 0,
  pageSize = 50
): Promise<PagedResponse<Subject>> => {
  try {
    const response = await privateApiClient.get(
      `/subjects/list?pageNum=${pageNum}&pageSize=${pageSize}`
    );
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getSubjectDetail = async (id: number): Promise<Subject> => {
  try {
    const response = await privateApiClient.get(`/subjects/detail?id=${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

// ===================================
// Question APIs (for Teachers)
// ===================================

export const listQuestions = async (
  subjectId: number,
  pageNum = 0,
  pageSize = 100
): Promise<PagedResponse<Question>> => {
  try {
    const payload = { subjectId, pageNum, pageSize };
    const response = await privateApiClient.post("/questions/list", payload);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const saveQuestion = async (
  questionData: SaveQuestionRequest
): Promise<Question> => {
  try {
    const response = await privateApiClient.post<Question>(
      "/questions/save",
      questionData
    );
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteQuestion = async (id: number): Promise<void> => {
  try {
    await privateApiClient.delete(`/questions/delete?id=${id}`);
  } catch (error) {
    handleApiError(error);
  }
};
