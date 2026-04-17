import { Link, useLocation } from 'react-router-dom';

const links = [
  { to: '/', label: '🏠 Dashboard' },
  { to: '/assignments', label: '📋 Assignments' },
  { to: '/students', label: '👥 Students' },
  { to: '/submissions', label: '📤 Submissions' },
  { to: '/teams', label: '👨‍🏫 Teams' },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  return (
    <aside className="w-64 min-h-screen bg-indigo-700 text-white flex flex-col shadow-lg">
      <div className="p-6 border-b border-indigo-600">
        <h1 className="text-xl font-bold tracking-wide">📚 AssignMgr</h1>
        <p className="text-indigo-300 text-xs mt-1">Management System</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              pathname === to
                ? 'bg-white text-indigo-700 shadow'
                : 'text-indigo-100 hover:bg-indigo-600'
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-indigo-600 text-xs text-indigo-300">
        DUMMYASSIGNMENT v1.0
      </div>
    </aside>
  );
}