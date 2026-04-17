import { Navigate } from 'react-router-dom';

function getAuth() {
  return {
    token: localStorage.getItem('token'),
    role: localStorage.getItem('role'),
  };
}

export function ProtectedAdminRoute({ children }) {
  const { token, role } = getAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (role !== 'admin') return <Navigate to="/student/assignments" replace />;
  return children;
}

export function ProtectedStudentRoute({ children }) {
  const { token, role } = getAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (role !== 'student') return <Navigate to="/" replace />;
  return children;
}

