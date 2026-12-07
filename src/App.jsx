import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

import ProtectedRoute from "./components/ProtectedRoute";

// Admin pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminOverview from "./pages/admin/AdminOverview";
import InstitutionalRecords from "./pages/admin/InstitutionalRecords";
import ProgramsPage from "./pages/admin/ProgramsPage";
import SemestersPage from "./pages/admin/SemestersPage";
import SubjectsPage from "./pages/admin/SubjectsPage";
import TeachersPage from "./pages/admin/TeachersPage";
import StudentsPage from "./pages/admin/StudentsPage";
import EnrollmentsPage from "./pages/admin/EnrollmentsPage";
import PromoteStudentsPage from "./pages/admin/PromoteStudentsPage";
import AssessmentManagement from "./pages/admin/AssessmentManagement";
import BatchesPage from "./pages/admin/BatchesPage";

// Teacher pages
import TeacherLayout from "./pages/teacher/TeacherLayout";
import TeacherOverview from "./pages/teacher/TeacherOverview";
import TeacherSubjects from "./pages/teacher/TeacherSubjects";
import TeacherMarks from "./pages/teacher/TeacherMarks";
import TeacherAttendance from "./pages/teacher/TeacherAttendance";
import TeacherAssignments from "./pages/teacher/TeacherAssignments";
import TeacherAssignmentHistory from "./pages/teacher/TeacherAssignmentHistory";
import TeacherAssignmentSubmissions from "./pages/teacher/TeacherAssignmentSubmissions";

// Student pages
import StudentLayout from "./pages/student/StudentLayout";
import StudentOverview from "./pages/student/StudentOverview";
import StudentResults from "./pages/student/StudentResults";
import StudentResultsHistory from "./pages/student/StudentResultsHistory";
import StudentAttendance from "./pages/student/StudentAttendance";
import StudentAssignments from "./pages/student/StudentAssignments";
import StudentPerformanceAnalytics from "./pages/student/StudentPerformanceAnalytics";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="records" element={<InstitutionalRecords />} />
          <Route path="programs" element={<ProgramsPage />} />
          <Route path="batches" element={<BatchesPage />} />
          <Route path="semesters" element={<SemestersPage />} />
          <Route path="subjects" element={<SubjectsPage />} />
          <Route path="teachers" element={<TeachersPage />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="enrollments" element={<EnrollmentsPage />} />
          <Route path="promote-students" element={<PromoteStudentsPage />} />
          <Route path="assessment" element={<AssessmentManagement />} />
        </Route>

        {/* Protected Teacher Dashboard */}
        <Route
          path="/teacher"
          element={
            <ProtectedRoute requiredRole="teacher">
              <TeacherLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<TeacherOverview />} />
          <Route path="subjects" element={<TeacherSubjects />} />
          <Route path="marks" element={<TeacherMarks />} />
          <Route path="attendance" element={<TeacherAttendance />} />
          <Route path="assignments" element={<TeacherAssignments />} />
          <Route
            path="assignment-history"
            element={<TeacherAssignmentHistory />}
          />
          <Route
            path="assignment/submissions"
            element={<TeacherAssignmentSubmissions />}
          />
        </Route>

        {/* Protected Student Dashboard */}
        <Route
          path="/student"
          element={
            <ProtectedRoute requiredRole="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentOverview />} />

          <Route path="results" element={<StudentResults />} />

          <Route
            path="results-history"
            element={<StudentResultsHistory />}
          />

          <Route path="attendance" element={<StudentAttendance />} />

          <Route path="assignments" element={<StudentAssignments />} />

          {/* Performance Analytics */}
          <Route
            path="performance-analytics"
            element={<StudentPerformanceAnalytics />}
          />
        </Route>

        {/* Backward compatibility */}
        <Route
          path="/student-dashboard"
          element={<Navigate to="/student" replace />}
        />

        <Route
          path="/teacher-dashboard"
          element={<Navigate to="/teacher" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;