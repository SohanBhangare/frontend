import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/axios';

export default function Dashboard() {
  const [stats, setStats] = useState({ assignments: 0, students: 0, submissions: 0 });

  useEffect(() => {
    Promise.all([
      API.get('/assignments'),
      API.get('/students'),
      API.get('/submissions'),
    ]).then(([a, s, sub]) => {
      setStats({ assignments: a.data.length, students: s.data.length, submissions: sub.data.length });
    });
  }, []);

  const cards = [
    { label: 'Total Assignments', value: stats.assignments, color: 'bg-indigo-500', icon: '📋' },
    { label: 'Total Students', value: stats.students, color: 'bg-purple-500', icon: '👥' },
    { label: 'Submissions', value: stats.submissions, color: 'bg-green-500', icon: '📤' },
  ];

  return (
    <div className="flex-1">
      <Navbar title="Dashboard" />
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {cards.map(c => (
            <div key={c.label} className={`${c.color} text-white rounded-xl p-6 shadow-md`}>
              <div className="text-3xl mb-2">{c.icon}</div>
              <div className="text-3xl font-bold">{c.value}</div>
              <div className="text-sm opacity-90 mt-1">{c.label}</div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold mb-2 text-gray-700">Welcome to Assignment Manager</h3>
          <p className="text-gray-500 text-sm">Use the sidebar to manage assignments, track student submissions, and view reports.</p>
        </div>
      </div>
    </div>
  );
}