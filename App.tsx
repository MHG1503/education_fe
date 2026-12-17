import { lazy, Suspense } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const StudentLayout = lazy(() => import("./layouts/StudentLayout"));
const StudentDashboard = lazy(() => import("./pages/student/StudentDashboard"));
const QuizPage = lazy(() => import("./pages/student/QuizPage"));
const StudentProfilePage = lazy(() => import("./pages/student/ProfilePage"));
const PracticePage = lazy(() => import("./pages/student/PracticePage"));
const HistoryPage = lazy(() => import("./pages/student/HistoryPage"));
const AchievementsPage = lazy(() => import("./pages/student/AchievementsPage"));
const TeacherLayout = lazy(() => import("./layouts/TeacherLayout"));
const TeacherDashboard = lazy(() => import("./pages/teacher/TeacherDashboard"));
const TeacherProfilePage = lazy(() => import("./pages/teacher/ProfilePage"));
const EducationLevelsPage = lazy(() => import("./pages/teacher/EducationLevelsPage"));
const ClassesPage = lazy(() => import("./pages/teacher/ClassesPage"));
const SchoolClassesPage = lazy(() => import("./pages/teacher/SchoolClassesPage"));
const SchoolClassDetailPage = lazy(() => import("./pages/teacher/SchoolClassDetailPage"));
const ExamsPage = lazy(() => import("./pages/teacher/ExamsPage"));
const CreateExamPage = lazy(() => import("./pages/teacher/CreateExamPage"));
const SubjectExamsPage = lazy(() => import("./pages/teacher/SubjectExamsPage"));
const ReportsPage = lazy(() => import("./pages/teacher/ReportsPage"));
const UsersPage = lazy(() => import("./pages/teacher/UsersPage"));
const UserDetailPage = lazy(() => import("./pages/teacher/UserDetailPage"));

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-100">
    <div className="rounded-2xl bg-white px-8 py-6 text-center shadow-sm ring-1 ring-slate-200">
      <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-sky-100 border-t-sky-600" />
      <p className="mt-3 text-sm font-semibold text-slate-600">Đang tải nội dung...</p>
    </div>
  </div>
);

function App() {
  return (
    <HashRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/student" element={<ProtectedRoute allowedRoles={["STUDENT", "USER"]}><StudentLayout /></ProtectedRoute>}>
            <Route index element={<StudentDashboard />} />
            <Route path="quiz/:quizId" element={<QuizPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
            <Route path="practice" element={<PracticePage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="achievements" element={<AchievementsPage />} />
          </Route>
          <Route path="/teacher" element={<ProtectedRoute allowedRoles={["TEACHER", "ADMIN", "MANAGER"]}><TeacherLayout /></ProtectedRoute>}>
            <Route index element={<TeacherDashboard />} />
            <Route path="profile" element={<TeacherProfilePage />} />
            <Route path="education-levels" element={<ProtectedRoute allowedRoles={["ADMIN"]}><EducationLevelsPage /></ProtectedRoute>} />
            <Route path="grades" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ClassesPage /></ProtectedRoute>} />
            <Route path="classes" element={<SchoolClassesPage />} />
            <Route path="classes/:classId" element={<SchoolClassDetailPage />} />
            <Route path="exams" element={<ExamsPage />} />
            <Route path="exams/create" element={<CreateExamPage />} />
            <Route path="exams/:id" element={<SubjectExamsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:userId" element={<UserDetailPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}

export default App;
