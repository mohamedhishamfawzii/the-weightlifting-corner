import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { sessionsApi } from '../api/endpoints';

interface Session {
  _id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  currentCount: number;
}

export default function Sessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sessionsApi.upcoming()
      .then((res) => setSessions(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm('Delete this session?')) return;
    try {
      await sessionsApi.delete(id);
      setSessions((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Sessions</h2>
        <Link to="/sessions/create" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700">
          Create Session
        </Link>
      </div>

      {sessions.length === 0 ? (
        <p className="text-center py-8 text-gray-500">No upcoming sessions.</p>
      ) : (
        <div className="space-y-2">
          {sessions.map((session) => (
            <div key={session._id} className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
              <div>
                <h3 className="font-medium">{session.title}</h3>
                <p className="text-sm text-gray-500">
                  {new Date(session.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  {' '}&middot; {session.startTime} - {session.endTime}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">{session.currentCount}/{session.capacity}</span>
                <Link to={`/sessions/${session._id}/attendees`} className="text-blue-600 text-sm hover:underline">Attendees</Link>
                <Link to={`/sessions/${session._id}/edit`} className="text-emerald-600 text-sm hover:underline">Edit</Link>
                <button onClick={() => handleDelete(session._id)} className="text-red-600 text-sm hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
