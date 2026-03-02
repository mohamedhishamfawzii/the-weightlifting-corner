import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { sessionsApi } from '../api/endpoints';

export default function SessionCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    capacity: 20,
    notes: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.name === 'capacity' ? parseInt(e.target.value) || 0 : e.target.value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await sessionsApi.create(form);
      navigate('/sessions');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to create session';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Link to="/sessions" className="text-emerald-600 hover:underline text-sm mb-4 inline-block">&larr; Back to sessions</Link>
      <h2 className="text-xl font-bold mb-4">Create Session</h2>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4 max-w-lg">
        {error && <div className="bg-red-50 text-red-600 p-3 rounded text-sm">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input name="title" value={form.title} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input name="date" type="date" value={form.date} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
            <input name="startTime" type="time" value={form.startTime} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
            <input name="endTime" type="time" value={form.endTime} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" required />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
          <input name="capacity" type="number" min="1" value={form.capacity} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
          <textarea name="notes" value={form.notes} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" rows={3} />
        </div>

        <button type="submit" disabled={loading} className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50">
          {loading ? 'Creating...' : 'Create Session'}
        </button>
      </form>
    </div>
  );
}
