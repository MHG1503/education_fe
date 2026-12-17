import apiService from "./api";
import type { Subject, TeachingAssignment } from "../types";

export const isAdminSession = () => (JSON.parse(localStorage.getItem("user") || "{}") as { role?: string }).role === "ADMIN";

/** Phân công của giáo viên đang đăng nhập; null nghĩa là quản trị viên, không bị giới hạn. */
export const loadMyAssignments = async (): Promise<TeachingAssignment[] | null> =>
  isAdminSession() ? null : apiService.teaching_assignments.getMine();

/** Quản trị viên quản lý mọi môn; giáo viên chỉ quản lý môn được phân công. */
export const loadManagedSubjects = async (): Promise<Subject[]> => {
  const [subjectPage, assignments] = await Promise.all([apiService.subjects.getList(0, 100), loadMyAssignments()]);
  if (!assignments) return subjectPage.content;
  const allowed = new Set(assignments.map((item) => item.subjectId));
  return subjectPage.content.filter((subject) => allowed.has(subject.id));
};

export const NO_SUBJECT_HINT = "Bạn chưa được phân công môn nào. Hãy liên hệ quản trị viên để được phân công.";
