import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/axios';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: '', email: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const fetchData = () => API.get('/students').then(r => setStudents(r.data));
  useEffect(() => { fetchData(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/students', form);
      setForm({ name: '', email: '' });
      setShow(false);
      fetchData();
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not add student');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this student?')) return;
    await API.delete(`/students/${id}`);
    fetchData();
  };

  return (
    <div className="flex-1">
      <Navbar title="Students" />
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-700">Students ({students.length})</h3>
          <button onClick={() => setShow(!show)} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Add Student</button>
        </div>
        {show && (
          <div className="bg-white rounded-xl shadow p-5 mb-4 max-w-md">
            <form onSubmit={handleAdd} className="space-y-3">
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                placeholder="Student name" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"/>
              <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                placeholder="Email address" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"/>
              <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm w-full">Add Student</button>
            </form>
            {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map(s => (
            <div key={s.id} className="bg-white rounded-xl shadow p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center font-bold text-sm">{s.name[0]}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 text-sm truncate">{s.name}</p>
                <p className="text-gray-400 text-xs truncate">{s.email}</p>
              </div>
              <button onClick={() => handleDelete(s.id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}