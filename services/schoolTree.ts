import type { EducationLevel, Grade, SchoolClass } from "../types";

export interface GradeNode {
  grade: Grade;
  classes: SchoolClass[];
  studentCount: number;
}

export interface LevelNode {
  /** null là nhóm "Chưa phân cấp" gồm các khối chưa gắn cấp học. */
  level: EducationLevel | null;
  name: string;
  grades: GradeNode[];
  classCount: number;
  studentCount: number;
}

export const countStudents = (classes: SchoolClass[]) => classes.reduce((sum, item) => sum + (item.studentCount ?? 0), 0);

const byName = (first: string, second: string) => first.localeCompare(second, "vi", { numeric: true });

/** Ghép ba danh sách phẳng của API thành cây Cấp học → Khối → Lớp. */
export const buildSchoolTree = (levels: EducationLevel[], grades: Grade[], classes: SchoolClass[]): LevelNode[] => {
  const toLevel = (level: EducationLevel | null, name: string, members: Grade[]): LevelNode => {
    const nodes = members
      .map((grade) => {
        const own = classes.filter((item) => item.gradeId === grade.id).sort((a, b) => byName(a.code, b.code));
        return { grade, classes: own, studentCount: countStudents(own) };
      })
      .sort((a, b) => byName(a.grade.gradeName ?? "", b.grade.gradeName ?? ""));
    return {
      level, name, grades: nodes,
      classCount: nodes.reduce((sum, node) => sum + node.classes.length, 0),
      studentCount: nodes.reduce((sum, node) => sum + node.studentCount, 0),
    };
  };
  const known = new Set(levels.map((level) => level.name));
  const orphans = grades.filter((grade) => !grade.educationLevelName || !known.has(grade.educationLevelName));
  const tree = [...levels]
    .map((level) => toLevel(level, level.name, grades.filter((grade) => grade.educationLevelName === level.name)))
    // Cấp có khối nhỏ hơn đứng trước: THCS (6–9) rồi THPT (10–12); cấp chưa có khối ở cuối.
    .sort((a, b) => byName(a.grades[0]?.grade.gradeName ?? "Ω", b.grades[0]?.grade.gradeName ?? "Ω"));
  if (orphans.length) tree.push(toLevel(null, "Chưa phân cấp", orphans));
  return tree;
};

/** Lựa chọn cho ô chọn lớp theo tầng Cấp → Khối → Lớp; bỏ các nhánh chưa có lớp. */
export const toClassOptions = (tree: LevelNode[]) => tree
  .filter((node) => node.classCount > 0)
  .map((node) => ({
    value: `level-${node.level?.id ?? "none"}`, label: node.name,
    children: node.grades.filter((item) => item.classes.length).map((item) => ({
      value: `grade-${item.grade.id}`, label: item.grade.gradeName ?? `Khối ${item.grade.id}`,
      children: item.classes.map((schoolClass) => ({ value: String(schoolClass.id), label: `${schoolClass.code} · ${schoolClass.name}` })),
    })),
  }));
