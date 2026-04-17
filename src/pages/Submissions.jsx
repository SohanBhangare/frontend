import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API, { API_BASE_URL } from '../api/axios';

export default function Submissions() {
  const [submissions, setSubmissions] = useState([]);
  const [gradesById, setGradesById] = useState({});
  const [feedbackById, setFeedbackById] = useState({});
  const [gradingId, setGradingId] = useState(null);

  useEffect(() => {
    API.get('/submissions').then(r => setSubmissions(r.data));
  }, []);

  const refresh = async () => {
    const r = await API.get('/submissions');
    setSubmissions(r.data);
  };

  const handleGrade = async (id) => {
    setGradingId(id);
    try {
      await API.put(`/submissions/${id}/grade`, {
        grade: gradesById[id],
        feedback: feedbackById[id] ?? '',
      });
      await refresh();
    } finally {
      setGradingId(null);
    }
  };

  return (
    <div className="flex-1">
      <Navbar title="Submissions" />
      <div className="p-6">
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
              <tr>
                {['#', 'Student', 'Assignment', 'Date', 'Status', 'Grade', 'File'].map(h => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {submissions.map((s, i) => (
                <tr key={s.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{s.student_name}</td>
                  <td className="px-4 py-3 text-gray-600">{s.assignment_title}</td>
                  <td className="px-4 py-3 text-gray-400">{new Date(s.submitted_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      s.status === 'graded' ? 'bg-green-100 text-green-700' :
                      s.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {s.status === 'graded' ? (
                      <span className="font-semibold text-indigo-600">{s.grade ?? '—'}</span>
                    ) : (
                      <div className="space-y-2">
                        <input
                          type="number"
                          value={gradesById[s.id] ?? ''}
                          onChange={(e) => setGradesById((prev) => ({ ...prev, [s.id]: e.target.value }))}
                          placeholder="Grade"
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                        <textarea
                          rows={2}
                          value={feedbackById[s.id] ?? ''}
                          onChange={(e) => setFeedbackById((prev) => ({ ...prev, [s.id]: e.target.value }))}
                          placeholder="Feedback"
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleGrade(s.id)}
                          disabled={gradingId === s.id}
                          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-lg px-3 py-2 text-xs font-semibold transition"
                        >
                          {gradingId === s.id ? 'Grading...' : 'Grade'}
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {s.file_path ? (
                      <a
                        href={`${API_BASE_URL}${s.file_path}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-indigo-600 hover:underline"
                      >
                        View file
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400">No file</span>
                    )}
                  </td>
                </tr>
              ))}
              {submissions.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-400">No submissions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}