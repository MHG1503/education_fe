import apiService from "./api";
import type { Exam, ExamResult, Subject } from "../types";

export interface StudentExams {
  subjects: Subject[];
  exams: Exam[];
  results: ExamResult[];
  resultByExam: Map<number, ExamResult>;
}

/** Đề học sinh được làm kèm kết quả đã có; API danh sách chỉ trả tên môn nên gắn lại id môn tại đây. */
export const loadStudentExams = async (): Promise<StudentExams> => {
  // Backend trả tối đa 100 đề mỗi trang; tải đủ các trang để không sót đề.
  const loadExams = async () => {
    const first = await apiService.exams.getAvailable({ pageNum: 1, pageSize: 100 });
    const rest = await Promise.all(Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, index) => apiService.exams.getAvailable({ pageNum: index + 2, pageSize: 100 })));
    return [first, ...rest].flatMap((page) => page.content);
  };
  const [subjectPage, examList, resultPage] = await Promise.all([
    apiService.subjects.getList(0, 100),
    loadExams(),
    apiService.user.getMyExamResults(1, 500),
  ]);
  return {
    subjects: subjectPage.content,
    exams: examList.map((exam) => ({ ...exam, subject: exam.subject || subjectPage.content.find((item) => item.subjectName === exam.subjectName) || { id: 0, subjectName: exam.subjectName || "Môn học" } })),
    results: resultPage.content,
    resultByExam: new Map(resultPage.content.map((result) => [result.exam.id, result])),
  };
};
