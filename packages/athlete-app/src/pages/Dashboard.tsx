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
  notes?: string;
}

export default function Dashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sessionsApi.upcoming()
      .then((res) => setSessions(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
    });
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Loading sessions...</div>;

  if (sessions.length === 0) {
    return <div className="text-center py-8 text-gray-500">No upcoming sessions in the next 7 days.</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Upcoming Sessions</h2>
      <div className="space-y-3">
        {sessions.map((session) => (
          <Link
            key={session._id}
            to={`/session/${session._id}`}
            className="block bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{session.title}</h3>
                <p className="text-sm text-gray-500">
                  {formatDate(session.date)} &middot; {session.startTime} - {session.endTime}
                </p>
              </div>
              <div className="text-right">
                <span className={`text-sm font-medium ${
                  session.currentCount >= session.capacity ? 'text-red-600' : 'text-green-600'
                }`}>
                  {session.currentCount}/{session.capacity}
                </span>
                <p className="text-xs text-gray-400">spots</p>
              </div>
            </div>
            {session.notes && <p className="mt-2 text-sm text-gray-600">{session.notes}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
