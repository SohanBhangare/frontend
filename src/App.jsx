import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Assignments from './pages/Assignments';
import CreateAssignment from './pages/CreateAssignment';
import EditAssignment from './pages/EditAssignment';
import Students from './pages/Students';
import Submissions from './pages/Submissions';
import Teams from './pages/Teams';
import Login from './pages/Login';
import Signup from './pages/Signup';
import StudentDashboardV2 from './pages/StudentDashboardV2';
import StudentSubmissions from './pages/StudentSubmissions';
import { ProtectedAdminRoute, ProtectedStudentRoute } from './components/ProtectedRoute';

function AdminLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

function HomeRedirect() {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) return <Navigate to="/login" replace />;
  if (role === 'admin') return <Navigate to="/" replace />;
  if (role === 'student') return <Navigate to="/student/assignments" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route element={<AdminLayout />}>
          <Route
            path="/"
            element={
              <ProtectedAdminRoute>
                <Dashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/assignments"
            element={
              <ProtectedAdminRoute>
                <Assignments />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/assignments/create"
            element={
              <ProtectedAdminRoute>
                <CreateAssignment />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/assignments/edit/:id"
            element={
              <ProtectedAdminRoute>
                <EditAssignment />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/students"
            element={
              <ProtectedAdminRoute>
                <Students />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/submissions"
            element={
              <ProtectedAdminRoute>
                <Submissions />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/teams"
            element={
              <ProtectedAdminRoute>
                <Teams />
              </ProtectedAdminRoute>
            }
          />
        </Route>

        <Route
          path="/student/assignments"
          element={
            <ProtectedStudentRoute>
              <StudentDashboardV2 />
            </ProtectedStudentRoute>
          }
        />
        <Route
          path="/student/submissions"
          element={
            <ProtectedStudentRoute>
              <StudentSubmissions />
            </ProtectedStudentRoute>
          }
        />

        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}