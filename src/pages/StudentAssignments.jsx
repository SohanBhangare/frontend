import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API, { API_BASE_URL } from '../api/axios';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [undoingId, setUndoingId] = useState(null);
  const [files, setFiles] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joinMessage, setJoinMessage] = useState('');

  const submissionMap = useMemo(() => {
    return submissions.reduce((acc, submission) => {
      acc[submission.assignment_id] = submission;
      return acc;
    }, {});
  }, [submissions]);

  const refreshSubmissions = async () => {
    const s = await API.get('/student/submissions');
    setSubmissions(s.data);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
      const [a, s] = await Promise.all([
          API.get('/student/assignments'),
          API.get('/student/submissions'),
        ]);
        if (!mounted) return;
        setAssignments(a.data);
        setSubmissions(s.data);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (assignmentId) => {
    if (!files[assignmentId]) {
      setSubmitError('Please choose a file before clicking submit.');
      return;
    }

    try {
      setSubmitError('');
      setSubmittingId(assignmentId);
      const existingSubmission = submissionMap[assignmentId];
      const fd = new FormData();
      fd.append('assignment_id', assignmentId);
      fd.append('file', files[assignmentId]);
      if (existingSubmission) {
        await API.put(`/student/submissions/${existingSubmission.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await API.post('/student/submissions', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      await refreshSubmissions();
      setFiles((prev) => ({
        ...prev,
        [assignmentId]: null,
      }));
    } catch (err) {
      setSubmitError(err?.response?.data?.error || 'Could not submit assignment');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleUndoSubmission = async (assignmentId) => {
    const existingSubmission = submissionMap[assignmentId];
    if (!existingSubmission) return;

    try {
      setSubmitError('');
      setUndoingId(assignmentId);
      await API.delete(`/student/submissions/${existingSubmission.id}`);
      await refreshSubmissions();
    } catch (err) {
      setSubmitError(err?.response?.data?.error || 'Could not undo submission');
    } finally {
      setUndoingId(null);
    }
  };

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoinMessage('');
    try {
      const r = await API.post('/student/teams/join', { code: joinCode.trim() });
      setJoinMessage(r.data.message || 'Joined team successfully');
      setJoinCode('');
    } catch (err) {
      setJoinMessage(err?.response?.data?.error || 'Could not join team');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Student Assignments" roleLabel="student" />
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Active Assignments</h3>
          <Link
            to="/student/submissions"
            className="text-sm font-medium text-indigo-700 hover:text-indigo-800 bg-white border border-indigo-100 px-4 py-2 rounded-xl shadow-sm"
          >
            My Submissions
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className="p-4 border-b border-gray-100 text-sm text-gray-600">
            Join a team using a code shared by your teacher.
          </div>
          <form onSubmit={handleJoinTeam} className="p-4 flex flex-col sm:flex-row gap-3">
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Enter team code (e.g., AB12CD34)"
              className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
            >
              Join Team
            </button>
          </form>
          {joinMessage && (
            <div className="px-4 pb-4 text-xs text-gray-600">
              {joinMessage}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 text-sm text-gray-600">
            Upload your work for the assignment. Grading is done by admin.
          </div>
          {submitError && (
            <div className="px-4 pt-4 text-sm text-red-600">{submitError}</div>
          )}

          <div className="p-4">
            {loading ? (
              <div className="text-gray-500 text-sm">Loading...</div>
            ) : assignments.length === 0 ? (
              <div className="text-gray-500 text-sm">No active assignments.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assignments.map((a) => {
                  const submission = submissionMap[a.id];
                  const submitted = Boolean(submission);
                  const graded = submission?.status === 'graded';
                  return (
                    <div
                      key={a.id}
                      className="p-4 rounded-xl border border-gray-100 hover:border-indigo-100 transition"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-semibold text-gray-900">{a.title}</div>
                          <div className="text-xs text-indigo-600 mt-1">Team: {a.team_name}</div>
                          {a.due_date && (
                            <div className="text-xs text-gray-500 mt-1">
                              Due: {new Date(a.due_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            graded
                              ? 'bg-green-100 text-green-700'
                              : submitted
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {graded ? 'Graded' : submitted ? 'Submitted' : 'Pending'}
                        </span>
                      </div>
                      {a.description && (
                        <p className="text-sm text-gray-600 mt-2 line-clamp-3">{a.description}</p>
                      )}

                      <div className="mt-4 space-y-2">
                        <div className="text-xs text-gray-500">
                          First choose a file, then submit. You can replace or undo the submission later.
                        </div>
                        <input
                          type="file"
                          onChange={(e) =>
                            setFiles((prev) => ({
                              ...prev,
                              [a.id]: e.target.files?.[0],
                            }))
                          }
                          className="block w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        {files[a.id] && (
                          <div className="text-xs text-gray-500">
                            Selected: {files[a.id].name}
                          </div>
                        )}
                        {submission?.file_path && (
                          <a
                            href={`${API_BASE_URL}${submission.file_path}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block text-xs text-indigo-600 hover:underline"
                          >
                            View current uploaded file
                          </a>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSubmit(a.id)}
                            disabled={submittingId === a.id || graded || !files[a.id]}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl px-4 py-2 font-semibold text-sm transition"
                          >
                            {submittingId === a.id
                              ? 'Saving...'
                              : submitted
                                ? 'Replace File'
                                : 'Upload & Submit'}
                          </button>
                          <button
                            onClick={() => handleUndoSubmission(a.id)}
                            disabled={!submitted || graded || undoingId === a.id}
                            className="flex-1 border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 rounded-xl px-4 py-2 font-semibold text-sm transition"
                          >
                            {undoingId === a.id ? 'Undoing...' : 'Undo Submission'}
                          </button>
                        </div>
                        {graded && (
                          <div className="text-xs text-gray-500">
                            This submission is graded, so it can no longer be edited or undone.
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

