import { HashRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StudentLayout from "./layouts/StudentLayout";
import StudentDashboard from "./pages/student/StudentDashboard";
import QuizPage from "./pages/student/QuizPage";
import TeacherLayout from "./layouts/TeacherLayout";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import StudentProfilePage from "./pages/student/ProfilePage";
import TeacherProfilePage from "./pages/teacher/ProfilePage";
import PracticePage from "./pages/student/PracticePage";
import HistoryPage from "./pages/student/HistoryPage";
import AchievementsPage from "./pages/student/AchievementsPage";
import ClassesPage from "./pages/teacher/ClassesPage";
import ExamsPage from "./pages/teacher/ExamsPage";
import ReportsPage from "./pages/teacher/ReportsPage";
import SubjectExamsPage from "./pages/teacher/SubjectExamsPage";
import EducationLevelsPage from "./pages/teacher/EducationLevelsPage";
import UsersPage from "./pages/teacher/UsersPage";
import UserDetailPage from "./pages/teacher/UserDetailPage";
import CreateExamPage from "./pages/teacher/CreateExamPage";

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Student Routes */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="quiz/:quizId" element={<QuizPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
          <Route path="practice" element={<PracticePage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher" element={<TeacherLayout />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="profile" element={<TeacherProfilePage />} />
          <Route path="education-levels" element={<EducationLevelsPage />} />
          <Route path="classes" element={<ClassesPage />} />
          <Route path="exams">
            <Route index element={<ExamsPage />} />
            <Route path="create" element={<CreateExamPage />} />
            <Route path=":id" element={<SubjectExamsPage />} />
          </Route>
          <Route path="reports" element={<ReportsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/:userId" element={<UserDetailPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
