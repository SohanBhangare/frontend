import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import API, { API_BASE_URL } from '../api/axios';

export default function StudentDashboard() {
  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [tab, setTab] = useState('pending'); // 'pending' | 'completed'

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

  const fetchTeams = async () => {
    const r = await API.get('/student/teams');
    setTeams(r.data);
    return r.data;
  };

  const fetchSubmissions = async () => {
    const r = await API.get('/student/submissions');
    setSubmissions(r.data);
    return r.data;
  };

  const fetchAssignments = async (opts) => {
    const nextTab = opts?.tab ?? tab;
    const nextTeamId = opts?.selectedTeamId ?? selectedTeamId;

    const params = new URLSearchParams();
    params.set('state', nextTab);
    if (nextTeamId) params.set('team_id', nextTeamId);

    const r = await API.get(`/student/assignments?${params.toString()}`);
    setAssignments(r.data);
    return r.data;
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        await Promise.all([fetchTeams(), fetchSubmissions(), fetchAssignments({ tab: 'pending', selectedTeamId: '' })]);
        if (!mounted) return;
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Refresh assignments when tab/team filter changes.
    if (loading) return;
    fetchAssignments().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, selectedTeamId]);

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoinMessage('');
    setSubmitError('');
    try {
      const r = await API.post('/student/teams/join', { code: joinCode.trim() });
      setJoinMessage(r.data.message || 'Joined team successfully');
      setJoinCode('');
      const nextTeams = await fetchTeams();
      if (!selectedTeamId && nextTeams.length > 0) setSelectedTeamId('');
      await fetchAssignments();
    } catch (err) {
      setJoinMessage(err?.response?.data?.error || 'Could not join team');
    }
  };

  const handleSubmit = async (assignment) => {
    setSubmitError('');

    if (assignment.status !== 'active') {
      setSubmitError('This assignment is completed, so you cannot submit.');
      return;
    }

    const assignmentId = assignment.id;
    if (!files[assignmentId]) {
      setSubmitError('Please choose a file before clicking submit.');
      return;
    }

    try {
      setSubmittingId(assignmentId);
      const existing = submissionMap[assignmentId];

      const fd = new FormData();
      fd.append('assignment_id', assignmentId);
      fd.append('file', files[assignmentId]);

      if (existing) {
        await API.put(`/student/submissions/${existing.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await API.post('/student/submissions', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      await fetchSubmissions();
      setFiles((prev) => ({ ...prev, [assignmentId]: null }));
    } catch (err) {
      setSubmitError(err?.response?.data?.error || 'Could not submit assignment');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleUndoSubmission = async (assignment) => {
    setSubmitError('');
    if (assignment.status !== 'active') {
      setSubmitError('This assignment is completed, so undo is not allowed.');
      return;
    }

    const existing = submissionMap[assignment.id];
    if (!existing) return;

    try {
      setUndoingId(assignment.id);
      await API.delete(`/student/submissions/${existing.id}`);
      await fetchSubmissions();
    } catch (err) {
      setSubmitError(err?.response?.data?.error || 'Could not undo submission');
    } finally {
      setUndoingId(assignment.id);
    }
  };

  const selectedTeam = teams.find((t) => String(t.id) === String(selectedTeamId));
  const assignmentsTitle =
    tab === 'completed' ? 'Completed Assignments' : selectedTeam ? `Pending Assignments - ${selectedTeam.name}` : 'Pending Assignments';

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Student Assignments" roleLabel="student" />
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">{assignmentsTitle}</h3>
            <p className="text-xs text-gray-500 mt-1">Choose a team (optional), then view Pending/Completed assignments.</p>
          </div>
          <Link
            to="/student/submissions"
            className="text-sm font-medium text-indigo-700 hover:text-indigo-800 bg-white border border-indigo-100 px-4 py-2 rounded-xl shadow-sm"
          >
            My Submissions
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 text-sm text-gray-600">
              Join a team
            </div>
            <form onSubmit={handleJoinTeam} className="p-4 space-y-3">
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Enter team code (e.g., AB12CD34)"
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <button
                type="submit"
                className="w-full px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
              >
                Join Team
              </button>
              {joinMessage && <div className="text-xs text-gray-600">{joinMessage}</div>}
            </form>
          </div>

          <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 text-sm text-gray-600">
              My Teams
            </div>
            <div className="p-4 space-y-3">
              <button
                type="button"
                onClick={() => setSelectedTeamId('')}
                className={`w-full px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                  !selectedTeamId
                    ? 'bg-indigo-50 border-indigo-100 text-indigo-700'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                All my teams
              </button>
              {teams.length === 0 ? (
                <div className="text-xs text-gray-500">
                  You have not joined any team yet. Use the join code above.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {teams.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTeamId(String(t.id))}
                      className={`text-left px-4 py-3 rounded-xl border transition ${
                        selectedTeamId === String(t.id)
                          ? 'bg-indigo-50 border-indigo-200'
                          : 'bg-white border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="text-sm font-semibold text-gray-900">{t.name}</div>
                      <div className="text-[11px] text-gray-500 mt-1 font-mono">Code: {t.code}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 text-sm text-gray-600">
              Show assignments
            </div>
            <div className="p-4 space-y-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setTab('pending')}
                  className={`flex-1 px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                    tab === 'pending'
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Pending
                </button>
                <button
                  type="button"
                  onClick={() => setTab('completed')}
                  className={`flex-1 px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                    tab === 'completed'
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Completed
                </button>
              </div>
              {tab === 'completed' && (
                <div className="text-xs text-gray-500">
                  Completed (closed) assignments are view-only.
                </div>
              )}
              {submitError && <div className="text-xs text-red-600">{submitError}</div>}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 text-sm text-gray-600">
            {tab === 'completed' ? 'Closed assignments for your team(s).' : 'Active assignments for your team(s). Upload your file and submit.'}
          </div>

          <div className="p-4">
            {loading ? (
              <div className="text-gray-500 text-sm">Loading...</div>
            ) : assignments.length === 0 ? (
              <div className="text-gray-500 text-sm">
                No {tab === 'completed' ? 'completed' : 'pending'} assignments found.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assignments.map((a) => {
                  const submission = submissionMap[a.id];
                  const submitted = Boolean(submission);
                  const graded = submission?.status === 'graded';
                  const canEdit = tab === 'pending' && a.status === 'active' && !graded;

                  return (
                    <div
                      key={a.id}
                      className="p-4 rounded-xl border border-gray-100 hover:border-indigo-100 transition"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-semibold text-gray-900">{a.title}</div>
                          <div className="text-xs text-indigo-600 mt-1">
                            Team: {a.team_name}
                          </div>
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
                                : tab === 'completed'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {graded ? 'Graded' : submitted ? 'Submitted' : tab === 'completed' ? 'Completed' : 'Pending'}
                        </span>
                      </div>

                      {a.description && (
                        <p className="text-sm text-gray-600 mt-2 line-clamp-3">{a.description}</p>
                      )}

                      <div className="mt-4 space-y-2">
                        {submission?.file_path && (
                          <a
                            href={`${API_BASE_URL}${submission.file_path}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block text-xs text-indigo-600 hover:underline"
                          >
                            View submitted file
                          </a>
                        )}

                        {tab === 'pending' ? (
                          <>
                            <div className="text-xs text-gray-500">
                              First choose a file, then submit.
                            </div>
                            <input
                              type="file"
                              disabled={!canEdit}
                              onChange={(e) =>
                                setFiles((prev) => ({
                                  ...prev,
                                  [a.id]: e.target.files?.[0],
                                }))
                              }
                              className="block w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 disabled:opacity-60"
                            />
                            {files[a.id] && (
                              <div className="text-xs text-gray-500">Selected: {files[a.id].name}</div>
                            )}

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleSubmit(a)}
                                disabled={!canEdit || submittingId === a.id || !files[a.id]}
                                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl px-4 py-2 font-semibold text-sm transition"
                              >
                                {submittingId === a.id
                                  ? 'Saving...'
                                  : submitted
                                    ? 'Replace File'
                                    : 'Upload & Submit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUndoSubmission(a)}
                                disabled={!submitted || !canEdit || undoingId === a.id}
                                className="flex-1 border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 rounded-xl px-4 py-2 font-semibold text-sm transition"
                              >
                                {undoingId === a.id ? 'Undoing...' : 'Undo Submission'}
                              </button>
                            </div>

                            {graded && (
                              <div className="text-xs text-gray-500">
                                This submission is graded, so it cannot be edited or undone.
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-xs text-gray-500">
                            This assignment is completed, so submission is disabled.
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

