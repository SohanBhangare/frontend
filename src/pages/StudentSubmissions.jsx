import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API, { API_BASE_URL } from '../api/axios';
import { Link } from 'react-router-dom';

export default function StudentSubmissions() {
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    API.get('/student/submissions').then((r) => setSubmissions(r.data));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="My Submissions" roleLabel="student" />
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Submissions</h3>
          <div className="flex items-center gap-2">
            <Link
              to="/student/assignments"
              className="text-sm font-medium text-indigo-700 hover:text-indigo-800 bg-white border border-indigo-100 px-4 py-2 rounded-xl shadow-sm"
            >
              Manage Submissions
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
              <tr>
                {['Assignment', 'Submitted At', 'Status', 'Grade'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                    No submissions yet.
                  </td>
                </tr>
              ) : (
                submissions.map((s) => (
                  <tr key={s.id} className="border-t hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-medium text-gray-800">
                      <div>{s.assignment_title}</div>
                      {s.file_path && (
                        <a
                          href={`${API_BASE_URL}${s.file_path}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-block text-xs text-indigo-600 hover:underline"
                        >
                          View uploaded file
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {s.submitted_at ? new Date(s.submitted_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          s.status === 'graded'
                            ? 'bg-green-100 text-green-700'
                            : s.status === 'submitted'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-indigo-600">{s.grade ?? '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

