import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/axios';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadTeams = () => {
    API.get('/teams')
      .then((r) => setTeams(r.data))
      .catch(() => {});
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError('');
    try {
      await API.post('/teams', { name });
      setName('');
      loadTeams();
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not create team');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1">
      <Navbar title="Teams" />
      <div className="p-6 max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Create a Team</h3>
          <p className="text-sm text-gray-500 mb-4">
            Generate a unique join code that students can use to join your team.
          </p>
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Team name (e.g., Batch A, Project Group 1)"
              className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? 'Creating...' : 'Create Team'}
            </button>
          </form>
          {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Your Teams</h3>
          {teams.length === 0 ? (
            <p className="text-sm text-gray-500">No teams yet. Create one above.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teams.map((t) => (
                <div
                  key={t.id}
                  className="border border-gray-100 rounded-xl p-4 flex flex-col gap-2 bg-gray-50"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-gray-900">{t.name}</div>
                      <div className="text-xs text-gray-400">
                        Created on {new Date(t.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-[11px] font-semibold px-3 py-1 rounded-full bg-indigo-100 text-indigo-700">
                      TEAM
                    </div>
                  </div>
                  <div className="text-xs text-gray-600">
                    Join code:
                    <span className="ml-2 font-mono font-semibold text-indigo-700 bg-indigo-50 px-2 py-1 rounded">
                      {t.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    Share this code with students so they can join this team from their dashboard.
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

