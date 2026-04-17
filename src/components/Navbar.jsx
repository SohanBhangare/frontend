import { useNavigate } from 'react-router-dom';

export default function Navbar({ title, roleLabel, showLogout = true }) {
  const role = roleLabel ?? localStorage.getItem('role') ?? 'admin';
  const label = role === 'student' ? 'Student' : 'Admin';
  const initial = role === 'student' ? 'S' : 'A';
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
      <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">{label} User</span>
        <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
          {initial}
        </div>
        {showLogout && (
          <button
            type="button"
            onClick={handleLogout}
            className="ml-2 text-sm font-medium text-red-600 hover:text-red-700 bg-white border border-red-200 px-3 py-2 rounded-xl shadow-sm"
          >
            Logout
          </button>
        )}
      </div>
    </header>
  );
}